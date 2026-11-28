# ZAM worker

ZAM is the AI assistant on mazhar.pages.dev. This Cloudflare Worker is its whole brain:

- `profile.js`: what ZAM knows about Maz, written from the resume. Edit this when the resume changes.
- `prompt.js`: ZAM's voice, honesty rules and recruiter mode (job description fit check).
- `validate.js`: what the browser is allowed to send.
- `providers.js`: the model providers (Groq, Cloudflare Workers AI) and streaming.
- `index.js`: the request handler (origin check, rate limit, size caps, fallback).

The browser sends only the conversation:

```json
{ "messages": [{ "role": "user", "content": "What does Maz do?" }], "lang": "en" }
```

Anything else (`model`, `temperature`, `max_tokens`, `tools`, `system` messages, extra fields) is rejected with `400`. The worker picks the model and adds the system prompt, so it can no longer be used as a free relay to Groq.

Limits: 20 requests per IP per hour (best effort, per isolate), 48 KB body, 20 messages, 10,000 characters per user message (enough for a job description), 4,000 per assistant message, 24,000 in total. Allowed origins are listed at the top of `index.js`.

## Deploy (run these yourself)

You need to be logged in to the Cloudflare account that owns `zam-proxy`.

```bash
cd zam-proxy
npx wrangler login                 # once, opens the browser
npx wrangler secret list           # GROQ_API_KEY should already be there
npx wrangler secret put GROQ_API_KEY   # only if it's missing; paste the gsk_... key
npx wrangler deploy
```

Nothing else to create:

- The Groq key you already have works. It has access to `openai/gpt-oss-120b` (checked on 28 Nov 2026).
- The Workers AI fallback uses the `[ai]` binding in `wrangler.toml`. It needs no key and is included in the free Workers plan (10,000 neurons per day). `wrangler deploy` attaches it.

The frontend needs no change in Cloudflare Pages: `VITE_ZAM_PROXY_URL` stays `https://zam-proxy.mazghul.workers.dev`. Redeploy the site so the new request format goes live (the old site sends `model`/`system` fields, which the new worker rejects, so deploy the worker and the site together).

### Check it works

```bash
# Should stream an answer
curl -N https://zam-proxy.mazghul.workers.dev \
  -H 'Origin: https://mazhar.pages.dev' -H 'Content-Type: application/json' \
  -d '{"messages":[{"role":"user","content":"What does Maz do at Fuze?"}]}'

# Should be rejected with 400 (client tries to pick the model)
curl -i https://zam-proxy.mazghul.workers.dev \
  -H 'Origin: https://mazhar.pages.dev' -H 'Content-Type: application/json' \
  -d '{"model":"openai/gpt-oss-120b","messages":[{"role":"user","content":"hi"}]}'
```

Logs: `npx wrangler tail` shows provider errors (for example a Groq rate limit, followed by the Workers AI fallback).

## Change the model (no code changes)

Settings are `[vars]` in `wrangler.toml`:

| Variable | Default | Meaning |
| --- | --- | --- |
| `ZAM_PROVIDER` | `groq` | Primary provider: `groq` or `workers-ai` |
| `ZAM_GROQ_MODEL` | `openai/gpt-oss-120b` | Groq model id |
| `ZAM_WORKERS_AI_MODEL` | `@cf/openai/gpt-oss-120b` | Workers AI model id |
| `ZAM_FALLBACK` | `workers-ai` | Tried when the primary fails: `workers-ai`, `groq` or `none` |
| `ZAM_REASONING_EFFORT` | `low` | For gpt-oss models: `low`, `medium` or `high` |

Edit the value and run `npx wrangler deploy`. For a one-off try without editing the file:

```bash
npx wrangler deploy --var ZAM_GROQ_MODEL:openai/gpt-oss-20b
```

Values set in the Cloudflare dashboard are overwritten by the next `wrangler deploy`, so keep `wrangler.toml` as the source of truth.

Examples:

- Run only on Cloudflare (no Groq): `ZAM_PROVIDER = "workers-ai"`, `ZAM_FALLBACK = "none"`.
- Groq models change often. Check https://console.groq.com/docs/deprecations every few months. When a model is retired, Groq returns `model_not_found`; the worker then falls back to Workers AI until you change `ZAM_GROQ_MODEL`.

## Update what ZAM knows

Edit `profile.js` (plain text, one section per job) and run `npx wrangler deploy`. Only use facts and numbers that are in the resume (`mazghul/resume`: `resume.html`, `NOTES.md`). If something isn't in the profile, ZAM says it doesn't know and points to mazghul@gmail.com.

Keep the profile compact: it is sent with every request, and its size decides how many chats fit in the free limits.

## Local development

```bash
cd zam-proxy
echo 'GROQ_API_KEY=gsk_...' > .dev.vars    # gitignored
npx wrangler dev                             # http://localhost:8787
```

Then run the site with `VITE_ZAM_PROXY_URL=http://localhost:8787` in `.env` and `npm run dev` (port 5173 is an allowed origin). The `AI` binding runs remotely in `wrangler dev`, so the fallback needs `wrangler login`.

Tests (plain Node 20+, no install needed):

```bash
cd zam-proxy
npm test
```

The old option of putting a Groq key in the browser (`VITE_GROQ_API_KEY`) is gone: it would expose the key and require the prompt to live in the browser again. Without a worker URL the site shows short offline answers.

## Why this model (free options, Nov 2026)

| Option | Free limits | Notes |
| --- | --- | --- |
| **Groq, `openai/gpt-oss-120b`** (default) | Free plan: 30 requests/min, 1,000/day, 8,000 tokens/min, 200,000 tokens/day | Existing key, no new account. Fastest streaming (answers start in about a second). Good English, Arabic, French and German; Tamil is weaker. Not on Groq's deprecation list. |
| **Cloudflare Workers AI, `@cf/openai/gpt-oss-120b`** (fallback) | 10,000 neurons/day, about 60 to 70 ZAM answers | Runs inside the Worker through the `AI` binding: no key, nothing to sign up for. Same model family, a bit slower. |
| Google Gemini API, Flash models | Free tier limits have been cut several times; check AI Studio | Strongest multilingual quality (including Tamil), but needs a new key, free-tier prompts may be used by Google to improve its products, and the limits change often. Not used. |
| Anthropic Claude, OpenAI | No free API tier | Pay per token, so ruled out. |

With a prompt of about 4,000 tokens, Groq's free plan allows roughly 2 chats per minute and 40 to 50 per day; Workers AI adds roughly 60 to 70 a day on top. Plenty for a portfolio. If ZAM gets popular, the cheapest upgrade is Groq's pay-as-you-go Developer tier, which needs no code change.

Why Llama stopped working: Groq shut down `llama-3.3-70b-versatile` and `llama-3.1-8b-instant` for free and developer accounts on 16 Aug 2026. The old frontend hard-coded `llama-3.3-70b-versatile`, so every request failed with `model_not_found`. The model is now chosen by the worker, so the next retirement is a one-line `wrangler.toml` change.
