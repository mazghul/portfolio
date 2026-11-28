/**
 * Durable state for ZAM, kept in one SQLite-backed Durable Object
 * (works on the Workers free plan, nothing to create by hand: the binding and
 * migration are in wrangler.toml).
 *
 * Holds:
 *   - per-IP request counts (IP stored only as a salted hash, deleted when its
 *     window ends) for durable rate limiting
 *   - daily usage (requests, estimated tokens) for the daily budget guard
 *   - questions ZAM couldn't answer (question text, topic, language, time;
 *     nothing about the visitor)
 *   - small key/value state (last health check, notification throttles)
 *
 * ZamStore holds the logic and only needs an object with
 * `exec(sql, ...bindings) -> { toArray() }`, so tests can run it on node:sqlite.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const QUESTION_RETENTION_MS = 90 * DAY_MS;
const MAX_QUESTION_CHARS = 500;

export function utcDay(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}
export function nextUtcMidnight(ms) {
  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
}

export class ZamStore {
  constructor(sql) {
    this.sql = sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS ip_hits (ip_hash TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS usage (day TEXT PRIMARY KEY, requests INTEGER NOT NULL DEFAULT 0, tokens INTEGER NOT NULL DEFAULT 0, unknown INTEGER NOT NULL DEFAULT 0, notified INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS questions (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, question TEXT NOT NULL, topic TEXT, lang TEXT, kind TEXT, notified INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    `);
  }

  rows(query, ...args) {
    return this.sql.exec(query, ...args).toArray();
  }

  usageRow(day) {
    return this.rows('SELECT requests, tokens, unknown, notified FROM usage WHERE day = ?', day)[0]
      ?? { requests: 0, tokens: 0, unknown: 0, notified: 0 };
  }

  /**
   * Admit one chat request, or say why not. Counts only admitted requests.
   * @returns {{ok: true, requests: number} | {ok: false, reason: 'ip'|'daily', count: number, resetAt: number}}
   */
  admit({ ipHash, now, ipLimit, ipWindowMs, dailyRequests, dailyTokens, estTokens }) {
    this.sql.exec('DELETE FROM ip_hits WHERE reset_at <= ?', now);
    const ip = this.rows('SELECT count, reset_at FROM ip_hits WHERE ip_hash = ?', ipHash)[0];
    if (ip && ip.count >= ipLimit) {
      return { ok: false, reason: 'ip', count: ip.count, resetAt: ip.reset_at };
    }

    const day = utcDay(now);
    const usage = this.usageRow(day);
    if (usage.requests >= dailyRequests || usage.tokens + estTokens > dailyTokens) {
      return { ok: false, reason: 'daily', count: usage.requests, resetAt: nextUtcMidnight(now) };
    }

    if (ip) this.sql.exec('UPDATE ip_hits SET count = count + 1 WHERE ip_hash = ?', ipHash);
    else this.sql.exec('INSERT INTO ip_hits (ip_hash, count, reset_at) VALUES (?, 1, ?)', ipHash, now + ipWindowMs);

    this.sql.exec(
      `INSERT INTO usage (day, requests, tokens) VALUES (?, 1, ?)
       ON CONFLICT(day) DO UPDATE SET requests = requests + 1, tokens = tokens + excluded.tokens`,
      day, estTokens,
    );
    return { ok: true, requests: usage.requests + 1 };
  }

  /** Log a question ZAM couldn't answer. Returns its id. */
  logQuestion({ now, question, topic, lang, kind }) {
    this.sql.exec('DELETE FROM questions WHERE ts < ?', now - QUESTION_RETENTION_MS);
    const q = String(question ?? '').slice(0, MAX_QUESTION_CHARS);
    const id = this.rows(
      'INSERT INTO questions (ts, question, topic, lang, kind) VALUES (?, ?, ?, ?, ?) RETURNING id',
      now, q, topic ? String(topic).slice(0, 200) : null, lang ?? null, kind ?? 'question',
    )[0].id;
    this.sql.exec(
      `INSERT INTO usage (day, unknown) VALUES (?, 1)
       ON CONFLICT(day) DO UPDATE SET unknown = unknown + 1`,
      utcDay(now),
    );
    return { id };
  }

  listQuestions({ sinceMs = 0, limit = 200 } = {}) {
    return this.rows(
      'SELECT id, ts, question, topic, lang, kind, notified FROM questions WHERE ts >= ? ORDER BY ts DESC LIMIT ?',
      sinceMs, Math.min(Number(limit) || 200, 1000),
    );
  }

  unnotifiedQuestions({ limit = 50 } = {}) {
    return this.rows('SELECT id, ts, question, topic, lang, kind FROM questions WHERE notified = 0 ORDER BY ts LIMIT ?', limit);
  }

  markNotified({ ids }) {
    for (const id of ids ?? []) this.sql.exec('UPDATE questions SET notified = 1 WHERE id = ?', id);
    return { ok: true };
  }

  /** Take one instant-notification slot for today, if under the cap. */
  takeNotifySlot({ now, cap }) {
    const day = utcDay(now);
    const usage = this.usageRow(day);
    if (usage.notified >= cap) return { ok: false };
    this.sql.exec(
      `INSERT INTO usage (day, notified) VALUES (?, 1)
       ON CONFLICT(day) DO UPDATE SET notified = notified + 1`,
      day,
    );
    return { ok: true };
  }

  /** True at most once per `everyMs` for a key (throttles alerts). */
  once({ key, now, everyMs }) {
    const last = Number(this.getKV({ key }).value ?? 0);
    if (now - last < everyMs) return { ok: false };
    this.setKV({ key, value: String(now) });
    return { ok: true };
  }

  getKV({ key }) {
    return { value: this.rows('SELECT value FROM kv WHERE key = ?', key)[0]?.value ?? null };
  }

  setKV({ key, value }) {
    this.sql.exec('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, value);
    return { ok: true };
  }

  stats({ now }) {
    return { day: utcDay(now), ...this.usageRow(utcDay(now)) };
  }
}

const OPS = new Set([
  'admit', 'logQuestion', 'listQuestions', 'unnotifiedQuestions', 'markNotified',
  'takeNotifySlot', 'once', 'getKV', 'setKV', 'stats',
]);

/** The Durable Object. Plain fetch interface: POST { op, args }. */
export class ZamState {
  constructor(ctx) {
    this.store = new ZamStore(ctx.storage.sql);
  }

  async fetch(request) {
    const { op, args } = await request.json();
    if (!OPS.has(op)) return new Response('unknown op', { status: 400 });
    return Response.json(this.store[op](args ?? {}));
  }
}

/**
 * Worker-side client for the single global ZamState instance.
 * Returns null when the binding is missing (then the worker falls back to
 * best-effort in-memory limits and skips logging).
 */
export function stateClient(env) {
  const ns = env?.ZAM_STATE;
  if (!ns) return null;
  const stub = ns.get(ns.idFromName('global'));
  const call = async (op, args) => {
    const res = await stub.fetch('https://zam-state/rpc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op, args }),
    });
    if (!res.ok) throw new Error(`state ${op} failed: ${res.status}`);
    return res.json();
  };
  return Object.fromEntries([...OPS].map((op) => [op, (args) => call(op, args)]));
}

/** Salted SHA-256 of the IP, shortened. The raw IP is never stored. */
export async function hashIp(ip, salt = '') {
  const data = new TextEncoder().encode(`${salt}|${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}
