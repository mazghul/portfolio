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

function cors(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') ?? '';

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors(origin) });
    }

    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    // Block requests from disallowed origins in production
    if (env.ENVIRONMENT === 'production' && !ALLOWED_ORIGINS.includes(origin)) {
      return new Response('Forbidden', { status: 403 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return new Response('Invalid JSON', { status: 400 });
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
