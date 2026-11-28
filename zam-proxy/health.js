/**
 * Model health check, run daily by the Cron Trigger (and on demand at
 * POST /admin/health-check).
 *
 * Providers retire models every few months. When that happens Groq answers
 * `model_not_found`; ZAM's chat keeps working through the Workers AI fallback,
 * and this check tells Maz so he can change ZAM_GROQ_MODEL.
 */
import { groqBody } from './providers.js';

const GROQ_MODELS_URL = 'https://api.groq.com/openai/v1/models';
const GROQ_CHAT_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function checkGroq(cfg, env) {
  const out = { provider: 'groq', model: cfg.groqModel, listed: null, works: null, error: null };
  if (!env.GROQ_API_KEY) {
    out.error = 'GROQ_API_KEY not set';
    return out;
  }
  const auth = { Authorization: `Bearer ${env.GROQ_API_KEY}` };
  try {
    const res = await fetch(GROQ_MODELS_URL, { headers: auth });
    if (res.ok) {
      const data = await res.json();
      out.listed = Array.isArray(data?.data) && data.data.some((m) => m.id === cfg.groqModel);
    } else {
      out.error = `models list HTTP ${res.status}`;
    }
  } catch (err) {
    out.error = `models list: ${err instanceof Error ? err.message : err}`;
  }
  try {
    const body = { ...groqBody(cfg, [{ role: 'user', content: 'Reply with OK.' }], 16), stream: false };
    const res = await fetch(GROQ_CHAT_URL, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    out.works = res.ok;
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 200);
      out.error = `chat HTTP ${res.status}: ${detail}`;
    }
  } catch (err) {
    out.works = false;
    out.error = `chat: ${err instanceof Error ? err.message : err}`;
  }
  return out;
}

async function checkWorkersAi(cfg, env) {
  const out = { provider: 'workers-ai', model: cfg.workersAiModel, works: null, error: null };
  if (!env.AI) {
    out.error = 'AI binding missing';
    return out;
  }
  try {
    await env.AI.run(cfg.workersAiModel, { messages: [{ role: 'user', content: 'Reply with OK.' }], max_tokens: 16 });
    out.works = true;
  } catch (err) {
    out.works = false;
    out.error = String(err instanceof Error ? err.message : err).slice(0, 200);
  }
  return out;
}

const isOk = (r) => r && r.works === true && r.listed !== false;

/** Check the configured providers. Returns a plain, secret-free report. */
export async function runHealthCheck(cfg, env, now = Date.now()) {
  const results = {};
  for (const p of new Set([cfg.provider, cfg.fallback].filter((x) => x && x !== 'none'))) {
    results[p] = p === 'groq' ? await checkGroq(cfg, env) : await checkWorkersAi(cfg, env);
  }
  const primary = results[cfg.provider];
  const fallback = cfg.fallback !== 'none' ? results[cfg.fallback] : undefined;
  return {
    checkedAt: new Date(now).toISOString(),
    primary,
    fallback,
    primaryOk: isOk(primary),
    fallbackOk: fallback ? isOk(fallback) : null,
  };
}

/** Human summary for the notification. */
export function healthProblemText(report) {
  const lines = [];
  const p = report.primary;
  if (p && !report.primaryOk) {
    if (p.listed === false) lines.push(`Groq no longer lists the model "${p.model}". It has probably been retired.`);
    else lines.push(`Primary model ${p.provider}/${p.model} is failing: ${p.error ?? 'unknown error'}`);
    lines.push(report.fallbackOk
      ? 'ZAM is still answering through the fallback (Workers AI).'
      : 'The fallback is not working either, so ZAM is showing offline answers.');
    lines.push('Fix: pick a current model at https://console.groq.com/docs/models and change ZAM_GROQ_MODEL in zam-proxy/wrangler.toml.');
  } else if (report.fallback && report.fallbackOk === false) {
    lines.push(`Fallback ${report.fallback.provider}/${report.fallback.model} is failing: ${report.fallback.error ?? 'unknown error'}. Primary is fine.`);
  }
  return lines.join('\n');
}
