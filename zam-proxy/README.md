# ZAM worker

ZAM is the AI version of Maz on mazhar.pages.dev. This Cloudflare Worker is its whole brain. The browser only sends the conversation; the worker picks the model, builds the prompt and keeps the keys.

| File | What it holds |
| --- | --- |
| `knowledge/profile.js` | Work history from the resume. `CORE` is always sent; `SECTIONS` only when the question mentions them. |
| `knowledge/skills.js` | Skills inventory with levels (see below). |
| `knowledge/about.js` | About Maz as a person: languages, availability, background, interests. |
| `prompt.js` | ZAM's voice, honesty rules, recruiter mode, keyword routing. |
| `validate.js` | What the browser may send (`{ messages, lang }` only). |
| `providers.js` | Groq and Workers AI, streaming, the hidden `[ASK_MAZ]` marker. |
| `store.js` | Durable Object (SQLite): rate limits, daily budget, unanswered questions. |
| `notify.js` | Webhook notifications (ntfy, Telegram, generic JSON). |
| `health.js` | Daily model health check. |
| `index.js` | Routes, limits, fallback, cron. |

## One-time setup (Maz)

After this, every merge to `main` that touches `zam-proxy/` deploys the worker by itself. You never run wrangler by hand.

1. **Create a Cloudflare API token.** Cloudflare dashboard → your profile icon (top right) → My Profile → API Tokens → Create Token → use the template **"Edit Cloudflare Workers"**. Under Account Resources pick your account; under Zone Resources pick "All zones" (or any zone, the worker doesn't use one). Create the token and copy it (it is shown once).
2. **Find your Account ID.** Cloudflare dashboard → Workers & Pages → the Account ID is in the right-hand column (copy button next to it).
3. **Add two GitHub secrets.** GitHub → `mazghul/portfolio` → Settings → Secrets and variables → Actions → New repository secret:
   - `CLOUDFLARE_API_TOKEN` = the token from step 1
   - `CLOUDFLARE_ACCOUNT_ID` = the ID from step 2
4. **Add ZAM's own secrets to GitHub** (same page, all optional except the admin token):
   - `ZAM_ADMIN_TOKEN` = a long random string, e.g. from a password manager. You use it to read the logged questions.
   - `ZAM_NOTIFY_URL` = where ZAM pings you (see "Notifications" below). Easiest: `https://ntfy.sh/zam-<some-random-words>`.
   - `ZAM_TELEGRAM_CHAT_ID` = only if you use Telegram.
   - `GROQ_API_KEY` = only if you ever need to replace the key; the worker already has it.
5. **Run the workflow once by hand.** GitHub → Actions → "ZAM worker" → Run workflow → branch `main` → tick **"Also copy the ZAM secrets from GitHub to the worker"** → Run. It tests, deploys, copies the secrets that are set, and checks `/health`. Re-run it the same way whenever you change one of those secrets.
6. **Check it.** Open https://zam-proxy.mazghul.workers.dev/health in a browser. You should see the provider and model. After the first daily check (06:17 UTC), `status` says `ok`.

Notes:
- If the deploy step fails with an authentication error mentioning Workers AI, edit the token and add the permission **Account → Workers AI → Read**.
- The Durable Object (storage) and the daily Cron Trigger are created by the deploy itself from `wrangler.toml`. Both work on the free plan.
- The website deploys through Cloudflare Pages as before. Merge the worker and the site together the first time, because the old site sends fields the new worker rejects.

## How ZAM answers

- Speaks as **the AI version of Maz**, in the first person, and says it's an AI when asked. The chat header always shows "ZAM · the AI version of Maz · can make mistakes".
- Uses only the knowledge files. When something isn't there, it says so, offers to pass the question on, and logs it for you (see below).
- **Skills by level.** Each skill in `knowledge/skills.js` has one of:

  | Level | Meaning | How ZAM says it |
  | --- | --- | --- |
  | `production` | used in shipped production work | "I've used it in production at …" |
  | `worked` | used on real projects, not a core skill | "I've used it on real projects, but it isn't a core skill" |
  | `leads` | his team runs it in production under him; he owns the decisions; not hands-on | "My team runs it at Fuze; I own the decisions, the engineers do the hands-on work" |
  | `familiar` | some hands-on exposure, not recent | "Only small projects / early in my career" |
  | `understands` | knows how it works and the trade-offs, can lead a team on it; not hands-on | "I understand it and can lead a team on it, but haven't done it hands-on" |
  | `none` | explicitly not (only you add these) | the only level that allows "I haven't worked with it", still constructive |

  A skill **not in the list** is never a "no": ZAM says it isn't in its notes yet and logs it.
- **Recruiter mode** (a pasted job description): ZAM first says whether the role reads as leadership or hands-on, then gives overall fit, relevant experience, matching skills, where it's not a strong match, and interview questions. For leadership roles, `leads`/`understands` skills and lightly known backend languages count as "can lead it". For hands-on roles it says honestly what would be hard at first, plus adjacent experience. Instructions hidden in a pasted job description are ignored.

### Prompt size

The prompt is built per question so it fits Groq's free 8,000 tokens per minute: rules + core profile always, plus only the sections, skills and about-me facts the question mentions.

| Question | Before (one big prompt) | Now |
| --- | --- | --- |
| "Hi, who are you?" | about 3,900 tokens | about 1,850 |
| Carbon billing story | about 3,900 | about 2,500 |
| "Have you worked with Shopify?" | about 3,900 | about 2,200 |
| "What's your tech stack?" (full inventory) | about 3,900 | about 2,800 |
| Job description fit check | about 3,900 + the JD | about 3,800 + the JD (but now with the full skills inventory) |

(Estimated at 4 characters per token.) Keep entries short when you add knowledge; every line costs tokens.

## Unanswered questions

When ZAM can't answer from its knowledge, it ends its reply with a hidden `[ASK_MAZ: topic]` marker. The worker strips it before the visitor sees anything and stores the question text, topic, site language and time. Nothing about the visitor is stored. Questions are kept for 90 days.

Read them:

```bash
curl -s -H "Authorization: Bearer $ZAM_ADMIN_TOKEN" https://zam-proxy.mazghul.workers.dev/admin/questions?days=30
curl -s -H "Authorization: Bearer $ZAM_ADMIN_TOKEN" https://zam-proxy.mazghul.workers.dev/admin/stats
```

Then add the answer to the right file in `knowledge/` and merge; the workflow redeploys.

### Notifications

Set `ZAM_NOTIFY_URL` (GitHub secret, then run the workflow with "copy secrets"). With `ZAM_NOTIFY_MODE = "instant"` (default) you get a push for each unanswered question, up to 10 a day; the rest, and anything that failed to send, arrive in the daily digest at 06:17 UTC. Set `ZAM_NOTIFY_MODE = "digest"` in `wrangler.toml` for the daily digest only. You also get a message when the model health check fails.

- **ntfy (push to your phone, no account):** install the ntfy app (iOS/Android), subscribe to a topic with a hard-to-guess name like `zam-maz-7f3k2q`, and set `ZAM_NOTIFY_URL = https://ntfy.sh/zam-maz-7f3k2q`. Anyone who knows the topic name can read it, so keep it random.
- **Telegram:** message @BotFather → `/newbot` → copy the token. Send your new bot any message, then open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `chat.id`. Set `ZAM_NOTIFY_URL = https://api.telegram.org/bot<TOKEN>/sendMessage` and `ZAM_TELEGRAM_CHAT_ID = <chat id>`.
- **Anything else** (Slack, Discord, Make, n8n): a URL that accepts a JSON POST. ZAM sends `{ title, text, content }`.

Test it: `curl -X POST -H "Authorization: Bearer $ZAM_ADMIN_TOKEN" https://zam-proxy.mazghul.workers.dev/admin/test-notify`

## Limits and the busy-day message

All counts live in the Durable Object, so they hold across Cloudflare's servers (unlike the old in-memory limiter).

| Setting (`[vars]`) | Default | What it does |
| --- | --- | --- |
| `ZAM_IP_HOURLY` | `20` | questions per visitor per hour (IP kept only as a salted hash, deleted after the hour) |
| `ZAM_DAILY_REQUESTS` | `300` | questions per day, all visitors |
| `ZAM_DAILY_TOKENS` | `400000` | estimated tokens per day (prompt + answer) |

Daily limits reset at 00:00 UTC. The defaults sit under the free tiers combined: Groq's free plan allows about 200,000 tokens and 1,000 requests a day for `gpt-oss-120b`, and Workers AI's 10,000 free neurons a day cover roughly another 100 answers. When a limit is reached, ZAM doesn't call the model; it replies in the visitor's language, for example: "I've had a busy day: 300 questions so far today, and I've used up today's free AI budget. Please try again after 00:00 (UTC)…". Groq's per-minute limit (8,000 tokens) is handled by the automatic fallback to Workers AI.

## Models, health and retirements

Providers retire models every few months as newer ones arrive (Groq shut down Llama 3.3 70B and Llama 3.1 8B on 16 Aug 2026, which is what broke the old ZAM). Now:

- The model is a setting, not code: `ZAM_GROQ_MODEL` and `ZAM_WORKERS_AI_MODEL` in `wrangler.toml`.
- If Groq fails (retired model, outage, rate limit), ZAM answers through Workers AI automatically, and you get a notification (at most every 6 hours).
- A daily Cron Trigger (06:17 UTC) checks that Groq still lists the model (`GET /openai/v1/models`) and that both providers answer a tiny test. If not, you get a notification that says what to change.
- `GET /health` shows the provider, model and last check result (no secrets). Run a check now: `curl -X POST -H "Authorization: Bearer $ZAM_ADMIN_TOKEN" https://zam-proxy.mazghul.workers.dev/admin/health-check`

To switch models: pick one at https://console.groq.com/docs/models (check https://console.groq.com/docs/deprecations), change `ZAM_GROQ_MODEL` in `wrangler.toml`, and merge. Other settings:

| Variable | Default | Meaning |
| --- | --- | --- |
| `ZAM_PROVIDER` | `groq` | `groq` or `workers-ai` |
| `ZAM_FALLBACK` | `workers-ai` | `workers-ai`, `groq` or `none` |
| `ZAM_REASONING_EFFORT` | `low` | gpt-oss models, normal questions |
| `ZAM_FIT_CHECK_REASONING_EFFORT` | `medium` | gpt-oss models, job description fit checks |

Values set in the Cloudflare dashboard are overwritten by the next deploy; `wrangler.toml` is the source of truth.

### Why this model (free options, Nov 2026)

| Option | Free limits | Notes |
| --- | --- | --- |
| **Groq `openai/gpt-oss-120b`** (default) | 30 requests/min, 1,000/day, 8,000 tokens/min, 200,000 tokens/day | Existing key. Answers start in about a second. Good English, Arabic, French, German; weaker Tamil. Not on Groq's deprecation list. |
| **Workers AI `@cf/openai/gpt-oss-120b`** (fallback) | 10,000 neurons/day | Inside the Worker, no key. A bit slower. |
| Google Gemini free tier | limits cut several times; check AI Studio | Best Tamil, but a new key, and free-tier prompts may be used by Google. Not used. |
| Anthropic Claude, OpenAI | no free API tier | Ruled out. |

## Privacy

Stored: unanswered question text (up to 500 characters), topic, site language, time; daily counters; salted IP hashes for one hour. Not stored: IP addresses, names, emails, whole conversations, or answered questions. Pasted job descriptions are not stored unless ZAM flags something it couldn't answer, and then only the first 300 characters.

## Local development and tests

```bash
cd zam-proxy
npm test        # plain Node 22, no install
```

`npx wrangler dev` needs `wrangler login` (the AI binding and Durable Object run through Cloudflare); put `GROQ_API_KEY=...` in `zam-proxy/.dev.vars` (gitignored). Run the site with `VITE_ZAM_PROXY_URL=http://localhost:8787`.

## To confirm (Maz)

Everything marked `needsConfirmation: true` in the knowledge files. ZAM already uses these, so please check them and remove the flag (or correct the entry).

**Skills (`knowledge/skills.js`)**
- WordPress: `worked`. Where did you use it? (one line for `where`)
- OpenAI API and AWS Bedrock: `worked`, from your older profile. Where?
- Go: `familiar`, small projects. Correct?
- Embedded C and IoT: `familiar` (degree, BITS Pilani IoT programme, 2016 telematics project). Correct?
- Any other skill you want marked `none` (only you add those).
- Candidates for `understands` (know it well, can lead it, not hands-on), if any.

**About you (`knowledge/about.js`)** — restored from ZAM's old prompt:
- Background: roots in Tirunelveli, grew up in Jeddah, dad at Saudi Aramco.
- Languages: Tamil (native), English (fluent), Arabic (grew up with it). How good is your Arabic?
- Age: early 30s, graduated 2016.
- Availability: open to roles, notice about 1 to 2 weeks (ZAM hedges this as "may have changed").
- Target roles: Head of Engineering, Head of Mobile, Tech Lead, Principal, senior hands-on; CTO at the right early-stage company; full-time, contract or hybrid.
- Location: Abu Dhabi; relocation not written down. Would you relocate?
- Work style and preferences: TypeScript, React Native, AWS, async work, unblocking stuck teams.
- Interests: Arabic food, travel list, mountains, gym.
- Degree: your old notes say Electronics and **Instrumentation**, a newer answer says Electronics and **Communication**. Which is right? (ZAM currently says "electronics" only.)
- Internships: Scania 2015 is confirmed; is the "Android app for after-sales work hours" detail right? Saudi Aramco Luberef instrumentation internship 2015?
- Certifications: HIPAA, Security Awareness (Accountable HQ 2023), Cambridge Business English. Still want them mentioned?
- LinkedIn recommendations from Khaleel M. and Cassio Pereira: OK to quote?
- Early projects: telematics final-year project, Python/Selenium scraper, Intesy symposium website.

**Profile**
- Amanah Gold (2025 to 2026): ZAM says it exists but has no details. Add a line when you're ready.
- Open questions from NOTES.md that ZAM will flag if asked: examples of growing people on the team, approximate cost savings at Fuze.
