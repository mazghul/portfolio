/**
 * ZAM — Cloudflare Worker
 *
 * The worker owns ZAM's brain: the system prompt, Maz's profile (profile.js),
 * the model and every generation parameter. The browser sends only the
 * conversation ({ messages, lang? }); any other field is rejected, so the
 * worker cannot be used as an open relay to the model provider.
 *
 * Providers (free tiers), configurable with env vars — see README.md:
 *   ZAM_PROVIDER          groq | workers-ai            (default groq)
 *   ZAM_GROQ_MODEL        Groq model id                (default openai/gpt-oss-120b)
 *   ZAM_WORKERS_AI_MODEL  Workers AI model id          (default @cf/openai/gpt-oss-120b)
 *   ZAM_FALLBACK          workers-ai | groq | none     (default workers-ai)
 *   ZAM_REASONING_EFFORT  low | medium | high          (gpt-oss only, default low)
 * Secret:  GROQ_API_KEY.   Binding: AI (Workers AI).
 */
import { buildSystemPrompt } from './prompt.js';
import { LIMITS, validateChatBody, fencePastedText, looksLikeLongPaste } from './validate.js';
export { ZamState } from './store.js';
import { readConfig, modelLabel, providerChain, callProvider } from './providers.js';

// Allowed origins — add your deployed portfolio URL here
export const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'https://mazghul.pages.dev',
  'https://maz-portfolio-8bn.pages.dev',
  'https://mazhar.pages.dev',
];

const MAX_TOKENS_CHAT = 450;
const MAX_TOKENS_FIT_CHECK = 1000; // recruiter mode answers are longer

// ── Rate limiting ────────────────────────────────────────────────────────────
// Per-isolate in-memory store. Cloudflare may serve many isolates in parallel
// so this is a "best-effort" first layer, not an absolute guarantee.
// For hard limits, add a Cloudflare Rate Limiting Rule in the dashboard.
const MAX_REQUESTS_PER_WINDOW = 20;             // requests
const RATE_WINDOW_MS          = 60 * 60 * 1000; // 1 hour

/** ip → { count, resetAt } */
const rateStore = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateStore.get(ip);

  if (!entry || now > entry.resetAt) {
    rateStore.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }

  entry.count++;
  return false;
}

// Periodically prune expired entries so the Map doesn't grow unboundedly
function pruneRateStore() {
  const now = Date.now();
  for (const [ip, entry] of rateStore) {
    if (now > entry.resetAt) rateStore.delete(ip);
  }
}

// ── CORS ─────────────────────────────────────────────────────────────────────
function cors(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonError(status, error, origin, extra = {}) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { ...cors(origin), 'Content-Type': 'application/json', ...extra },
  });
}

// ── Handler ──────────────────────────────────────────────────────────────────
export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') ?? '';

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors(origin) });
    }

    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    // Origin check — always enforced; ALLOWED_ORIGINS includes localhost for dev
    if (!ALLOWED_ORIGINS.includes(origin)) {
      return new Response('Forbidden', { status: 403 });
    }

    // IP rate limiting
    const clientIP =
      request.headers.get('CF-Connecting-IP') ??
      request.headers.get('X-Forwarded-For')?.split(',')[0].trim() ??
      'unknown';

    pruneRateStore();

    if (isRateLimited(clientIP)) {
      return jsonError(429, 'Too many requests. Please try again later.', origin, {
        'Retry-After': '3600',
        'X-RateLimit-Limit': String(MAX_REQUESTS_PER_WINDOW),
      });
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

    const maxTokens = looksLikeLongPaste(checked.messages) ? MAX_TOKENS_FIT_CHECK : MAX_TOKENS_CHAT;

    // Try the primary provider, then the fallback. Errors are logged, never echoed.
    for (const name of chain) {
      const activeCfg = { ...cfg, provider: name };
      const messages = [
        { role: 'system', content: buildSystemPrompt({ lang: checked.lang, modelLabel: modelLabel(activeCfg), messages: checked.messages, fitCheck: looksLikeLongPaste(checked.messages) }) },
        ...fencePastedText(checked.messages),
      ];
      try {
        const stream = await callProvider(name, activeCfg, env, messages, maxTokens);
        return new Response(stream, {
          status: 200,
          headers: {
            ...cors(origin),
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'X-Accel-Buffering': 'no',
          },
        });
      } catch (err) {
        console.error(`ZAM: provider ${name} failed:`, err instanceof Error ? err.message : err);
      }
    }

    return jsonError(502, 'ZAM is unavailable right now', origin);
  },
};
