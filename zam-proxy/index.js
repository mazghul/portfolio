/**
 * ZAM — Cloudflare Worker
 *
 * The worker owns ZAM's brain: the system prompt, Maz's knowledge
 * (knowledge/*.js), the model and every generation parameter. The browser
 * sends only the conversation ({ messages, lang? }); any other field is
 * rejected, so the worker cannot be used as an open relay.
 *
 * Routes
 *   POST /                    chat (streams SSE); origin-checked
 *   GET  /health              provider/model status, no secrets
 *   GET  /admin/questions     unanswered questions (Bearer ZAM_ADMIN_TOKEN)
 *   GET  /admin/stats         today's usage (Bearer ZAM_ADMIN_TOKEN)
 *   POST /admin/health-check  run the model check now (Bearer ZAM_ADMIN_TOKEN)
 *   POST /admin/test-notify   send a test notification (Bearer ZAM_ADMIN_TOKEN)
 *   cron (daily)              health check + digest of unanswered questions
 *
 * Settings: see README.md and the [vars] in wrangler.toml.
 */
import { buildPrompt } from './prompt.js';
import { LIMITS, validateChatBody, fencePastedText, looksLikeLongPaste } from './validate.js';
import { readConfig, modelLabel, providerChain, callProvider, askMazFilter } from './providers.js';
import { stateClient, hashIp } from './store.js';
import { limitMessage } from './messages.js';
import { notify, notifyConfigured, formatQuestion } from './notify.js';
import { runHealthCheck, healthProblemText } from './health.js';

export { ZamState } from './store.js';

// Allowed origins — add your deployed portfolio URL here
export const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'https://mazghul.pages.dev',
  'https://maz-portfolio-8bn.pages.dev',
  'https://mazhar.pages.dev',
];

const MAX_TOKENS_CHAT = 450;
const MAX_TOKENS_FIT_CHECK = 2200; // recruiter mode answers are longer, and reasoning tokens count towards the limit

const HOUR_MS = 60 * 60 * 1000;
const INSTANT_NOTIFY_CAP = 10; // per day; the rest go in the daily digest

/** Limits, overridable with [vars]. Defaults sit under the free tiers (see README). */
export function readLimits(env = {}) {
  const num = (v, d) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : d);
  return {
    ipHourly: num(env.ZAM_IP_HOURLY, 20),
    dailyRequests: num(env.ZAM_DAILY_REQUESTS, 300),
    dailyTokens: num(env.ZAM_DAILY_TOKENS, 400_000),
  };
}

// ── Fallback rate limiting (only when the Durable Object binding is missing) ─
const memoryHits = new Map(); // ip → { count, resetAt }
function memoryAdmit(ip, limit, now) {
  for (const [k, v] of memoryHits) if (now > v.resetAt) memoryHits.delete(k);
  const entry = memoryHits.get(ip);
  if (!entry) {
    memoryHits.set(ip, { count: 1, resetAt: now + HOUR_MS });
    return { ok: true };
  }
  if (entry.count >= limit) return { ok: false, reason: 'ip', count: entry.count, resetAt: entry.resetAt };
  entry.count++;
  return { ok: true };
}

// ── HTTP helpers ─────────────────────────────────────────────────────────────
function cors(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(status, data, headers = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers },
  });
}

function jsonError(status, error, origin, extra = {}) {
  return json(status, { error }, { ...cors(origin), ...extra });
}

function timingSafeEqual(a, b) {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function isAdmin(request, env) {
  const token = env.ZAM_ADMIN_TOKEN;
  if (!token) return false;
  const header = request.headers.get('Authorization') ?? '';
  const given = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  return given.length > 0 && timingSafeEqual(given, token);
}

// ── Unanswered questions ─────────────────────────────────────────────────────
async function recordUnknown(env, state, { messages, topics, lang, fitCheck, now }) {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
  const question = fitCheck ? `Job description fit check: ${lastUser.slice(0, 300)}` : lastUser;
  const topic = topics.join(', ') || null;
  const { id } = await state.logQuestion({ now, question, topic, lang, kind: fitCheck ? 'fit-check' : 'question' });

  if (!notifyConfigured(env) || (env.ZAM_NOTIFY_MODE || 'instant') === 'digest') return;
  const slot = await state.takeNotifySlot({ now, cap: INSTANT_NOTIFY_CAP });
  if (!slot.ok) return; // goes into the daily digest instead
  const sent = await notify(env, {
    title: 'ZAM could not answer a question',
    text: `${formatQuestion({ ts: now, question, topic, lang })}\n\nAdd the answer to zam-proxy/knowledge/ so ZAM knows next time.`,
    tags: ['question'],
  });
  if (sent) await state.markNotified({ ids: [id] });
}

// ── Chat ─────────────────────────────────────────────────────────────────────
async function handleChat(request, env, ctx) {
  const origin = request.headers.get('Origin') ?? '';
  if (!ALLOWED_ORIGINS.includes(origin)) {
    return new Response('Forbidden', { status: 403 });
  }

  // Body size guard — reject oversized payloads before parsing
  const contentLength = Number(request.headers.get('Content-Length') ?? 0);
  if (contentLength > LIMITS.MAX_BODY_BYTES) {
    return jsonError(413, 'Payload too large', origin);
  }

  let body;
  try {
    const raw = await request.arrayBuffer();
    if (raw.byteLength > LIMITS.MAX_BODY_BYTES) {
      return jsonError(413, 'Payload too large', origin);
    }
    body = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return jsonError(400, 'Invalid JSON', origin);
  }

  // Only { messages, lang } is accepted — no model, system prompt or params
  const checked = validateChatBody(body);
  if (!checked.ok) {
    return jsonError(400, checked.error, origin);
  }

  const cfg = readConfig(env);
  const chain = providerChain(cfg, env);
  if (chain.length === 0) {
    console.error('ZAM: no provider configured (set GROQ_API_KEY or add the AI binding)');
    return jsonError(503, 'ZAM is not configured', origin);
  }

  const now = Date.now();
  const fitCheck = looksLikeLongPaste(checked.messages);
  const maxTokens = fitCheck ? MAX_TOKENS_FIT_CHECK : MAX_TOKENS_CHAT;
  const userMessages = fencePastedText(checked.messages);
  const promptFor = (name) =>
    buildPrompt({
      lang: checked.lang,
      modelLabel: modelLabel({ ...cfg, provider: name }),
      messages: checked.messages,
      fitCheck,
    }).prompt;

  // Rough token estimate (about 3.5 characters per token) for the daily budget
  const chars = promptFor(chain[0]).length + userMessages.reduce((n, m) => n + m.content.length, 0);
  const estTokens = Math.ceil(chars / 3.5) + maxTokens;

  // Durable rate limit + daily budget
  const limits = readLimits(env);
  const ip =
    request.headers.get('CF-Connecting-IP') ??
    request.headers.get('X-Forwarded-For')?.split(',')[0].trim() ??
    'unknown';
  const state = stateClient(env);
  let admission;
  try {
    admission = state
      ? await state.admit({
          ipHash: await hashIp(ip, env.ZAM_IP_SALT ?? 'zam'),
          now,
          ipLimit: limits.ipHourly,
          ipWindowMs: HOUR_MS,
          dailyRequests: limits.dailyRequests,
          dailyTokens: limits.dailyTokens,
          estTokens,
        })
      : memoryAdmit(ip, limits.ipHourly, now);
  } catch (err) {
    console.error('ZAM: state unavailable, using memory limits:', err instanceof Error ? err.message : err);
    admission = memoryAdmit(ip, limits.ipHourly, now);
  }
  if (!admission.ok) {
    const message = limitMessage(admission.reason, { count: admission.count, resetAt: admission.resetAt, lang: checked.lang });
    return json(429, { error: 'rate_limited', reason: admission.reason, message, resetAt: new Date(admission.resetAt).toISOString() }, {
      ...cors(origin),
      'Retry-After': String(Math.max(1, Math.ceil((admission.resetAt - now) / 1000))),
    });
  }

  // Try the primary provider, then the fallback. Errors are logged, never echoed.
  for (const [i, name] of chain.entries()) {
    const messages = [{ role: 'system', content: promptFor(name) }, ...userMessages];
    try {
      const runCfg = { ...cfg, provider: name, ...(fitCheck ? { reasoningEffort: cfg.fitCheckReasoningEffort } : {}) };
      const stream = await callProvider(name, runCfg, env, messages, maxTokens);
      const filtered = stream.pipeThrough(
        askMazFilter(({ flagged, topics }) => {
          if (flagged && state) {
            ctx?.waitUntil?.(
              recordUnknown(env, state, { messages: checked.messages, topics, lang: checked.lang, fitCheck, now })
                .catch((err) => console.error('ZAM: logging question failed:', err instanceof Error ? err.message : err)),
            );
          }
        }),
      );
      return new Response(filtered, {
        status: 200,
        headers: {
          ...cors(origin),
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'X-Accel-Buffering': 'no',
        },
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      console.error(`ZAM: provider ${name} failed:`, detail);
      if (i === 0 && state && notifyConfigured(env)) {
        // Tell Maz the primary is failing, at most every 6 hours.
        ctx?.waitUntil?.(
          state.once({ key: 'alert:primary', now, everyMs: 6 * HOUR_MS }).then((r) =>
            r.ok && notify(env, {
              title: 'ZAM: primary model failing',
              text: `${name} failed: ${detail.slice(0, 300)}\n${chain.length > 1 ? 'Answering through the fallback for now.' : 'No fallback configured.'}`,
              tags: ['warning'],
            }),
          ).catch(() => {}),
        );
      }
    }
  }

  return jsonError(502, 'ZAM is unavailable right now', origin);
}

// ── Health and admin ─────────────────────────────────────────────────────────
async function lastHealth(state) {
  if (!state) return null;
  try {
    const { value } = await state.getKV({ key: 'health' });
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

async function handleHealth(env) {
  const cfg = readConfig(env);
  const state = stateClient(env);
  const report = await lastHealth(state);
  const status = (ok) => (ok === true ? 'ok' : ok === false ? 'failing' : 'unknown');
  const model = (p) => (p === 'groq' ? cfg.groqModel : p === 'workers-ai' ? cfg.workersAiModel : null);
  let today = null;
  try {
    if (state) today = (await state.stats({ now: Date.now() })).requests;
  } catch {
    // ignore
  }
  return json(200, {
    ok: report ? report.primaryOk || report.fallbackOk === true : null,
    primary: { provider: cfg.provider, model: model(cfg.provider), status: status(report?.primaryOk) },
    fallback: cfg.fallback === 'none'
      ? null
      : { provider: cfg.fallback, model: model(cfg.fallback), status: status(report?.fallbackOk) },
    lastCheck: report?.checkedAt ?? null,
    questionsToday: today,
  }, { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
}

async function handleAdmin(request, env, url) {
  if (!env.ZAM_ADMIN_TOKEN) return json(404, { error: 'admin disabled: set the ZAM_ADMIN_TOKEN secret' });
  if (!isAdmin(request, env)) return json(401, { error: 'unauthorized' }, { 'WWW-Authenticate': 'Bearer' });
  const state = stateClient(env);
  const route = `${request.method} ${url.pathname.replace(/\/+$/, '')}`;

  if (route === 'POST /admin/test-notify') {
    if (!notifyConfigured(env)) return json(400, { error: 'ZAM_NOTIFY_URL is not set' });
    const sent = await notify(env, { title: 'ZAM test notification', text: 'Notifications from ZAM are working.', tags: ['white_check_mark'] });
    return json(sent ? 200 : 502, { sent });
  }
  if (route === 'POST /admin/health-check') {
    return json(200, await dailyJob(env, { digest: false }));
  }
  if (!state) return json(503, { error: 'ZAM_STATE binding missing' });
  if (route === 'GET /admin/questions') {
    const days = Math.min(Number(url.searchParams.get('days')) || 30, 90);
    const questions = await state.listQuestions({ sinceMs: Date.now() - days * 24 * HOUR_MS, limit: 500 });
    return json(200, {
      days,
      count: questions.length,
      questions: questions.map((q) => ({ ...q, time: new Date(q.ts).toISOString() })),
    });
  }
  if (route === 'GET /admin/stats') {
    return json(200, { ...(await state.stats({ now: Date.now() })), limits: readLimits(env), health: await lastHealth(state) });
  }
  return json(404, { error: 'not found' });
}

// ── Daily job (cron) ─────────────────────────────────────────────────────────
export async function dailyJob(env, { digest = true } = {}) {
  const cfg = readConfig(env);
  const state = stateClient(env);
  const report = await runHealthCheck(cfg, env);
  if (state) await state.setKV({ key: 'health', value: JSON.stringify(report) });

  const problem = healthProblemText(report);
  if (problem) {
    console.error('ZAM health:', problem);
    await notify(env, { title: 'ZAM health check: action needed', text: problem, tags: ['warning'] });
  }

  let digested = 0;
  if (digest && state && notifyConfigured(env)) {
    const pending = await state.unnotifiedQuestions({ limit: 30 });
    if (pending.length) {
      const sent = await notify(env, {
        title: `ZAM: ${pending.length} question${pending.length === 1 ? '' : 's'} it couldn't answer`,
        text: `${pending.map(formatQuestion).join('\n')}\n\nFull list: GET /admin/questions`,
        tags: ['question'],
      });
      if (sent) {
        await state.markNotified({ ids: pending.map((q) => q.id) });
        digested = pending.length;
      }
    }
  }
  return { health: report, problem: problem || null, digested };
}

// ── Entry points ─────────────────────────────────────────────────────────────
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') ?? '';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors(origin) });
    }
    if (url.pathname === '/health' && request.method === 'GET') {
      return handleHealth(env);
    }
    if (url.pathname.startsWith('/admin/')) {
      return handleAdmin(request, env, url);
    }
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }
    return handleChat(request, env, ctx);
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(dailyJob(env).catch((err) => console.error('ZAM daily job failed:', err)));
  },
};
