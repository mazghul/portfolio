// Tests for knowledge routing, skills levels, durable limits, unanswered-question
// logging, health and admin. Uses node:sqlite to run the real Durable Object
// logic. Run with: cd zam-proxy && npm test
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

import worker, { dailyJob } from '../index.js';
import { ZamState } from '../store.js';
import { buildPrompt } from '../prompt.js';
import { SKILLS, LEVELS } from '../knowledge/skills.js';
import { ABOUT } from '../knowledge/about.js';
import { limitMessage } from '../messages.js';
import { buildNotifyRequest } from '../notify.js';

const ORIGIN = 'https://mazhar.pages.dev';
const ADMIN = 'test-admin-token';

// ── Fake Durable Object backed by node:sqlite ────────────────────────────────
function sqlAdapter(db) {
  return {
    exec(query, ...args) {
      if (args.length === 0 && query.trim().split(';').filter((s) => s.trim()).length > 1) {
        db.exec(query);
        return { toArray: () => [] };
      }
      const stmt = db.prepare(query);
      if (/^\s*select|returning/i.test(query)) return { toArray: () => stmt.all(...args) };
      stmt.run(...args);
      return { toArray: () => [] };
    },
  };
}
function fakeNamespace() {
  const obj = new ZamState({ storage: { sql: sqlAdapter(new DatabaseSync(':memory:')) } });
  return {
    idFromName: (n) => n,
    get: () => ({ fetch: (url, init) => obj.fetch(new Request(url, init)) }),
  };
}

// ── Mock network: Groq chat, Groq models, notify webhook ─────────────────────
let realFetch;
let calls;
let groqReply;
let groqStatus;
let groqModels;

beforeEach(() => {
  realFetch = globalThis.fetch;
  calls = [];
  groqReply = 'Sure, happy to help.';
  groqStatus = 200;
  groqModels = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    calls.push({ url: u, init });
    if (u.endsWith('/openai/v1/models')) {
      return Response.json({ data: groqModels.map((id) => ({ id })) });
    }
    if (u.endsWith('/chat/completions')) {
      if (groqStatus !== 200) return new Response('{"error":"nope"}', { status: groqStatus });
      const body = JSON.parse(init.body);
      if (!body.stream) return Response.json({ choices: [{ message: { content: 'OK' } }] });
      // Split the reply into small chunks to exercise marker holdback.
      const chunks = groqReply.match(/.{1,7}/gs) ?? [];
      const sse = chunks.map((c) => `data: ${JSON.stringify({ choices: [{ delta: { content: c } }] })}\n\n`).join('') + 'data: [DONE]\n\n';
      return new Response(sse, { headers: { 'Content-Type': 'text/event-stream' } });
    }
    if (u.startsWith('https://ntfy.sh/')) return new Response('ok');
    throw new Error(`unexpected fetch ${u}`);
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

let ipN = 0;
function chatReq(body, ip = `10.9.0.${ipN++ % 250}`) {
  return new Request('https://zam.test/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN, 'CF-Connecting-IP': ip },
    body: JSON.stringify(body),
  });
}
function makeCtx() {
  const pending = [];
  return { waitUntil: (p) => pending.push(p), done: () => Promise.all(pending) };
}
function makeEnv(extra = {}) {
  return { GROQ_API_KEY: 'gsk_test', ZAM_STATE: fakeNamespace(), ZAM_ADMIN_TOKEN: ADMIN, ...extra };
}
async function sseText(res) {
  return (await res.text())
    .split('\n')
    .filter((l) => l.startsWith('data: {'))
    .map((l) => JSON.parse(l.slice(6)).choices[0].delta.content)
    .join('');
}
const groqBodies = () => calls.filter((c) => c.url.endsWith('/chat/completions')).map((c) => JSON.parse(c.init.body));
const ask = (content) => ({ messages: [{ role: 'user', content }] });

// ── Skills inventory and routing ─────────────────────────────────────────────
test('skills: every entry has a valid level; none entries are confirmed', () => {
  for (const s of SKILLS) assert.ok(LEVELS.includes(s.level), `${s.name} has level ${s.level}`);
  // none entries are only the ones Maz confirmed himself
  for (const s of SKILLS.filter((x) => x.level === 'none')) assert.ok(!s.needsConfirmation, s.name);
  const k8s = SKILLS.find((s) => s.name === 'Kubernetes');
  assert.equal(k8s.level, 'leads');
  assert.ok(!k8s.needsConfirmation);
  assert.ok(k8s.adjacent.includes('Docker'));
});

test('routing: a skill question includes that skill with its level', () => {
  const p = (q) => buildPrompt({ messages: [{ role: 'user', content: q }] }).prompt;
  assert.match(p('Have you worked with Shopify?'), /- Shopify: used on real projects, not a core skill; Diamond Foundry/);
  assert.match(p('Do you know Java Spring?'), /- Java Spring: only small projects, not recent; used early in his career, not deeply/);
  assert.match(p('Do you use Kubernetes?'), /- Kubernetes: my team runs it in production; I own the decisions; NOT my own hands-on work; Fuze runs on Kubernetes/);
  assert.match(p('Do you use Kubernetes?'), /adjacent hands-on: Docker/);
});

test('routing: an unlisted skill is never a "no" and shows the inventory for context', () => {
  const { prompt, route } = buildPrompt({ messages: [{ role: 'user', content: 'Have you used Kafka?' }] });
  assert.equal(route.skills.length, 0);
  assert.equal(route.inventory, true);
  assert.ok(!/- Kafka:/.test(prompt));
  assert.match(prompt, /A skill that isn't in the inventory below is NOT a "no"/);
  assert.match(prompt, /\[ASK_MAZ: X\]/);
});

test('routing: personal questions pull in about-me facts; time-sensitive ones are hedged', () => {
  const { prompt, route } = buildPrompt({ messages: [{ role: 'user', content: 'What is your notice period and which languages do you speak?' }] });
  assert.deepEqual(route.about.map((a) => a.id).sort(), ['availability', 'languages']);
  assert.match(prompt, /notice period of about 1 to 2 weeks\. \(may have changed\)/);
  assert.ok(ABOUT.every((a) => !/20%|20\+ apps|70%/.test(a.text)));
});

test('routing: small questions keep the prompt small', () => {
  const small = buildPrompt({ messages: [{ role: 'user', content: 'Hi, who are you?' }] }).prompt;
  assert.ok(small.length < 8000, `prompt is ${small.length} chars`);
  assert.ok(!small.includes('Tentkotta, a streaming service'), 'detail sections only when relevant');
  const billing = buildPrompt({ messages: [{ role: 'user', content: 'Tell me about the Carbon Health billing story' }] }).prompt;
  assert.ok(billing.includes('16 days within their own 30-day period'));
});

const HEAD_OF_ENG_JD = `Head of Engineering, Series B consumer app, Dubai.
You will lead a team of 12 engineers across mobile and web, own the technical roadmap, hiring and delivery.
Our stack: React Native (Expo), Next.js, Node.js on AWS. Services run on Kubernetes (EKS) with GitOps.
Requirements:
- 8+ years of engineering, 3+ years leading teams
- Strong React Native and Next.js background
- Experience owning platforms that run on Kubernetes
- Experience hiring and growing engineers
Nice to have: Kafka, Go.
We offer equity, a learning budget and a hybrid setup in Dubai. Our interview process has three stages.`;

test('recruiter mode: Head of Engineering JD treats team-run Kubernetes as a match, not a gap', async () => {
  const env = makeEnv();
  const res = await worker.fetch(chatReq(ask(HEAD_OF_ENG_JD)), env, makeCtx());
  await res.text();
  const sent = groqBodies()[0];
  const system = sent.messages[0].content;
  assert.equal(sent.max_tokens, 2200);
  assert.equal(sent.reasoning_effort, 'medium');
  assert.match(system, /- Kubernetes: my team runs it in production; I own the decisions; NOT my own hands-on work; Fuze runs on Kubernetes; his team owns it/);
  assert.match(system, /For leadership roles, team-run skills and lightly known languages are matches I can lead/);
  assert.match(system, /never announce it/); // role type decided silently
  assert.match(system, /never suggest interview questions/);
  assert.doesNotMatch(system, /interview questions that test/);
  assert.match(system, /hands-on in shipped production work: .*React Native.*Next\.js/);
  assert.ok(sent.messages[1].content.includes('<<<PASTED_TEXT'));
});

// ── Unanswered questions: marker stripped, logged, notified ──────────────────
test('unknown question: marker is hidden, question is logged and Maz is notified', async () => {
  const env = makeEnv({ ZAM_NOTIFY_URL: 'https://ntfy.sh/zam-test-topic' });
  groqReply = "That isn't in what Maz has told me yet. I can pass the question on to him. [ASK_MAZ: Kafka]";
  const ctx = makeCtx();
  const res = await worker.fetch(chatReq({ ...ask('Have you used Kafka?'), lang: 'en' }), env, ctx);
  const text = await sseText(res);
  await ctx.done();
  assert.ok(!text.includes('ASK_MAZ'), 'marker must not reach the visitor');
  assert.match(text, /pass the question on to him\.$/);

  const ntfy = calls.filter((c) => c.url.startsWith('https://ntfy.sh/'));
  assert.equal(ntfy.length, 1);
  assert.match(ntfy[0].init.body, /\[Kafka\]: Have you used Kafka\?/);

  const list = await worker.fetch(new Request('https://zam.test/admin/questions', { headers: { Authorization: `Bearer ${ADMIN}` } }), env);
  const data = await list.json();
  assert.equal(data.count, 1);
  assert.equal(data.questions[0].question, 'Have you used Kafka?');
  assert.equal(data.questions[0].topic, 'Kafka');
  assert.equal(data.questions[0].notified, 1);
  assert.deepEqual(Object.keys(data.questions[0]).sort(), ['id', 'kind', 'lang', 'notified', 'question', 'time', 'topic', 'ts']);
});

test('unknown question without a webhook is stored, and the daily digest sends it later', async () => {
  const env = makeEnv();
  groqReply = "I don't know that one yet. [ASK_MAZ: notice period in 2027]";
  const ctx = makeCtx();
  await (await worker.fetch(chatReq(ask('Will you be free in 2027?')), env, ctx)).text();
  await ctx.done();
  assert.equal(calls.filter((c) => c.url.startsWith('https://ntfy.sh/')).length, 0);

  const withHook = { ...env, ZAM_NOTIFY_URL: 'https://ntfy.sh/zam-test-topic' };
  const out = await dailyJob(withHook);
  assert.equal(out.digested, 1);
  const digest = calls.filter((c) => c.url.startsWith('https://ntfy.sh/')).pop();
  assert.match(digest.init.headers.Title, /1 question it couldn't answer/);
});

test('answered questions are not logged', async () => {
  const env = makeEnv();
  const ctx = makeCtx();
  await (await worker.fetch(chatReq(ask('What do you do at Fuze?')), env, ctx)).text();
  await ctx.done();
  const data = await (await worker.fetch(new Request('https://zam.test/admin/questions', { headers: { Authorization: `Bearer ${ADMIN}` } }), env)).json();
  assert.equal(data.count, 0);
});

// ── Durable limits and friendly messages ─────────────────────────────────────
test('per-IP limit is durable and answers with a friendly message in the visitor language', async () => {
  const env = makeEnv({ ZAM_IP_HOURLY: '2' });
  const ip = '203.0.113.7';
  for (let i = 0; i < 2; i++) assert.equal((await worker.fetch(chatReq(ask('hi'), ip), env, makeCtx())).status, 200);
  const res = await worker.fetch(chatReq({ ...ask('hallo'), lang: 'de' }, ip), env, makeCtx());
  assert.equal(res.status, 429);
  const data = await res.json();
  assert.equal(data.reason, 'ip');
  assert.match(data.message, /Versuch es bitte in \d+ Minuten wieder/);
  assert.ok(Number(res.headers.get('Retry-After')) > 0);
  // A different visitor is not affected
  assert.equal((await worker.fetch(chatReq(ask('hi'), '203.0.113.8'), env, makeCtx())).status, 200);
});

test('daily budget stops before the free limits, with real counts and reset time', async () => {
  const env = makeEnv({ ZAM_DAILY_REQUESTS: '3' });
  for (let i = 0; i < 3; i++) assert.equal((await worker.fetch(chatReq(ask('hi')), env, makeCtx())).status, 200);
  const before = groqBodies().length;
  const res = await worker.fetch(chatReq(ask('hi')), env, makeCtx());
  assert.equal(res.status, 429);
  const data = await res.json();
  assert.equal(data.reason, 'daily');
  assert.match(data.message, /I've had a busy day: 3 questions so far today/);
  assert.match(data.message, /try again in \d+ (minutes|hours?)/);
  assert.equal(groqBodies().length, before, 'no model call when over budget');
});

test('daily token budget also counts', async () => {
  const env = makeEnv({ ZAM_DAILY_TOKENS: '4000' });
  assert.equal((await worker.fetch(chatReq(ask('hi')), env, makeCtx())).status, 200);
  assert.equal((await worker.fetch(chatReq(ask('hi')), env, makeCtx())).status, 429);
});

test('limit messages exist for all site languages', () => {
  for (const lang of ['en', 'ar', 'de', 'fr', 'ta']) {
    const m = limitMessage('daily', { count: 42, resetAt: Date.UTC(2026, 0, 2), now: Date.UTC(2026, 0, 1, 21), lang });
    assert.ok(m.includes('42') && m.includes('3') && !m.includes('UTC'), lang);
  }
  assert.match(limitMessage('ip', { resetAt: 46 * 60_000, now: 0 }), /try again in 46 minutes/);
});

// ── Health ───────────────────────────────────────────────────────────────────
test('health: reports config without secrets, then the daily check result', async () => {
  const env = makeEnv({ AI: { run: async () => ({ response: 'OK' }) }, ZAM_NOTIFY_URL: 'https://ntfy.sh/zam-secret-topic' });
  let res = await worker.fetch(new Request('https://zam.test/health'), env);
  let data = await res.json();
  assert.equal(data.primary.model, 'openai/gpt-oss-120b');
  assert.equal(data.primary.status, 'unknown');
  const raw = JSON.stringify(data);
  for (const secret of ['gsk_test', ADMIN, 'zam-secret-topic']) assert.ok(!raw.includes(secret));

  await dailyJob(env);
  data = await (await worker.fetch(new Request('https://zam.test/health'), env)).json();
  assert.equal(data.ok, true);
  assert.equal(data.primary.status, 'ok');
  assert.equal(data.fallback.status, 'ok');
});

test('health: a retired Groq model is detected and Maz is notified', async () => {
  groqModels = ['openai/gpt-oss-20b'];
  groqStatus = 404;
  const env = makeEnv({ AI: { run: async () => ({ response: 'OK' }) }, ZAM_NOTIFY_URL: 'https://ntfy.sh/zam-test-topic' });
  const out = await dailyJob(env, { digest: false });
  assert.equal(out.health.primaryOk, false);
  assert.match(out.problem, /no longer lists the model "openai\/gpt-oss-120b"/);
  assert.match(out.problem, /still answering through the fallback/);
  const alert = calls.filter((c) => c.url.startsWith('https://ntfy.sh/')).pop();
  assert.match(alert.init.headers.Title, /health check/);
  const data = await (await worker.fetch(new Request('https://zam.test/health'), env)).json();
  assert.equal(data.primary.status, 'failing');
  assert.equal(data.ok, true); // fallback keeps ZAM up
});

// ── Admin auth ───────────────────────────────────────────────────────────────
test('admin: disabled without a token, 401 with a wrong one, 200 with the right one', async () => {
  const url = 'https://zam.test/admin/questions';
  assert.equal((await worker.fetch(new Request(url), makeEnv({ ZAM_ADMIN_TOKEN: undefined }))).status, 404);
  const env = makeEnv();
  assert.equal((await worker.fetch(new Request(url), env)).status, 401);
  assert.equal((await worker.fetch(new Request(url, { headers: { Authorization: 'Bearer wrong' } }), env)).status, 401);
  assert.equal((await worker.fetch(new Request(url, { headers: { Authorization: `Bearer ${ADMIN}x` } }), env)).status, 401);
  assert.equal((await worker.fetch(new Request(url, { headers: { Authorization: `Bearer ${ADMIN}` } }), env)).status, 200);
  const stats = await worker.fetch(new Request('https://zam.test/admin/stats', { headers: { Authorization: `Bearer ${ADMIN}` } }), env);
  assert.equal(stats.status, 200);
  assert.equal((await stats.json()).limits.dailyRequests, 300);
});

// ── Notifier formats ─────────────────────────────────────────────────────────
test('notify: ntfy, Telegram and generic JSON requests', () => {
  const msg = { title: 'T', text: 'body' };
  const n = buildNotifyRequest({ ZAM_NOTIFY_URL: 'https://ntfy.sh/topic' }, msg);
  assert.equal(n.init.headers.Title, 'T');
  assert.equal(n.init.body, 'body');
  const t = buildNotifyRequest({ ZAM_NOTIFY_URL: 'https://api.telegram.org/botX/sendMessage', ZAM_TELEGRAM_CHAT_ID: '42' }, msg);
  assert.deepEqual(JSON.parse(t.init.body).chat_id, '42');
  const j = buildNotifyRequest({ ZAM_NOTIFY_URL: 'https://hooks.example.com/x' }, msg);
  assert.match(JSON.parse(j.init.body).text, /T\nbody/);
});

// ── Fit-check fixes (Nov 2026 live test) ─────────────────────────────────────
test('recruiter mode: a short job description still switches it on', async () => {
  const env = makeEnv();
  const jd = 'We are hiring a Senior Backend Engineer (hands-on). Requirements: 5+ years building backend services in Go, PostgreSQL, Kubernetes, gRPC, AWS. Nice to have: React Native.';
  assert.ok(jd.length < 300);
  const res = await worker.fetch(chatReq(ask(jd)), env, makeCtx());
  await res.text();
  assert.equal(groqBodies()[0].max_tokens, 2200);
});

test('prompt: the skills inventory shows plain words, never raw level ids', () => {
  const system = buildPrompt({ messages: [{ role: 'user', content: 'What is your tech stack?' }], fitCheck: true }).prompt;
  const inventory = system.slice(system.indexOf('KNOWLEDGE: skills inventory'));
  for (const id of ['production', 'worked', 'leads', 'familiar', 'understands', 'none']) {
    assert.doesNotMatch(inventory, new RegExp(`^(- [^:]+: )?${id}\\b`, 'm'), id);
  }
  assert.match(system, /Skills my team runs \(such as Kubernetes\) are never my own hands-on or production experience/);
  assert.match(system, /always write Mazhar as one word/);
});

// ── Chat transcript fixes (Nov 2026) ─────────────────────────────────────────
test('prompt: "is maz any good" brings in recommendations and the confidence rule', () => {
  const { prompt, route } = buildPrompt({ messages: [{ role: 'user', content: 'i meant is maz any good' }] });
  assert.ok(route.about.some((a) => a.id === 'recommendations'));
  assert.match(prompt, /are about my work, never about this chat/);
  assert.match(prompt, /never "Maz has\.\.\."/);
  assert.match(prompt, /Never claim to be the human Maz/);
});

test('prompt: only named live apps, and disclaimers only when asked', () => {
  const { prompt } = buildPrompt({ messages: [{ role: 'user', content: 'What apps have you shipped?' }] });
  assert.match(prompt, /Voxa, InOne and Plate are not live yet/);
  assert.match(prompt, /Don't add disclaimers or the email to other answers/);
});

test('skills: Redux-Saga is listed, so a job asking for it is a match', () => {
  const p = buildPrompt({ messages: [{ role: 'user', content: 'Do you know Redux-Saga?' }] }).prompt;
  assert.match(p, /- Redux-Saga: hands-on in shipped production work/);
});
