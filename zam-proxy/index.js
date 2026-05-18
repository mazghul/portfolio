/**
 * ZAM Proxy — Cloudflare Worker
 *
 * Sits between the portfolio and Groq API.
 * The GROQ_API_KEY never reaches the browser — it lives only here,
 * in Cloudflare's encrypted environment variables.
 *
 * Deploy:
 *   cd zam-proxy
 *   npx wrangler deploy
 *   npx wrangler secret put GROQ_API_KEY   ← paste your gsk_... key
 *
 * Then set in portfolio .env:
 *   VITE_ZAM_PROXY_URL=https://zam-proxy.<your-subdomain>.workers.dev
 */

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

// Allowed origins — add your deployed portfolio URL here
const ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'https://mazghul.pages.dev',
  'https://maz-portfolio-8bn.pages.dev',
  'https://mazhar.pages.dev',
];

// ── Rate limiting ────────────────────────────────────────────────────────────
// Per-isolate in-memory store. Cloudflare may serve many isolates in parallel
// so this is a "best-effort" first layer, not an absolute guarantee.
// For hard limits, add a Cloudflare Rate Limiting Rule in the dashboard.
const MAX_REQUESTS_PER_WINDOW = 20;   // requests
const RATE_WINDOW_MS          = 60 * 60 * 1000; // 1 hour
const MAX_BODY_BYTES          = 16 * 1024;       // 16 KB
const MAX_MESSAGES            = 50;              // conversation depth cap
const MAX_MESSAGE_CHARS       = 4000;            // per-message character cap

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
  };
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
      return new Response('Too Many Requests', {
        status: 429,
        headers: {
          ...cors(origin),
          'Retry-After': '3600',
          'X-RateLimit-Limit': String(MAX_REQUESTS_PER_WINDOW),
        },
      });
    }

    // Body size guard — reject oversized payloads before parsing
    const contentLength = Number(request.headers.get('Content-Length') ?? 0);
    if (contentLength > MAX_BODY_BYTES) {
      return new Response('Payload Too Large', { status: 413, headers: cors(origin) });
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY_BYTES) {
        return new Response('Payload Too Large', { status: 413, headers: cors(origin) });
      }
      body = JSON.parse(raw);
    } catch {
      return new Response('Invalid JSON', { status: 400, headers: cors(origin) });
    }

    // Request shape validation — must look like a legitimate chat request
    if (
      !body ||
      typeof body !== 'object' ||
      !Array.isArray(body.messages) ||
      body.messages.length === 0 ||
      body.messages.length > MAX_MESSAGES
    ) {
      return new Response('Bad Request', { status: 400, headers: cors(origin) });
    }

    // Validate individual messages
    for (const msg of body.messages) {
      if (
        typeof msg !== 'object' ||
        typeof msg.content !== 'string' ||
        msg.content.length > MAX_MESSAGE_CHARS
      ) {
        return new Response('Bad Request', { status: 400, headers: cors(origin) });
      }
    }

    // Forward to Groq — API key injected server-side, never visible to browser
    const groqResponse = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
      },
      body: JSON.stringify(body),
    });

    if (!groqResponse.ok) {
      const err = await groqResponse.text();
      return new Response(err, {
        status: groqResponse.status,
        headers: cors(origin),
      });
    }

    // Stream the SSE response straight through
    return new Response(groqResponse.body, {
      status: 200,
      headers: {
        ...cors(origin),
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'X-Accel-Buffering': 'no',
      },
    });
  },
};
