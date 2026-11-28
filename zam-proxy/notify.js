/**
 * Notifications to Maz through one webhook, configured with secrets:
 *
 *   ZAM_NOTIFY_URL      where to send. Examples:
 *                         https://ntfy.sh/<your-secret-topic>          (ntfy push, no account)
 *                         https://api.telegram.org/bot<TOKEN>/sendMessage (Telegram bot)
 *                         any URL that accepts a JSON POST (Slack, Discord, Make, n8n...)
 *   ZAM_NOTIFY_FORMAT   ntfy | telegram | json   (optional, guessed from the URL)
 *   ZAM_TELEGRAM_CHAT_ID  your chat id (Telegram only)
 *   ZAM_NOTIFY_MODE     instant (default: each unanswered question, max 10 a day,
 *                       the rest go in the daily digest) | digest (daily only)
 *
 * With no ZAM_NOTIFY_URL, nothing is sent; questions are still stored and can
 * be read at GET /admin/questions.
 */

export function notifyConfigured(env) {
  return !!env?.ZAM_NOTIFY_URL;
}

export function notifyFormat(env) {
  const explicit = (env.ZAM_NOTIFY_FORMAT || '').trim().toLowerCase();
  if (explicit) return explicit;
  const url = env.ZAM_NOTIFY_URL || '';
  if (url.includes('ntfy')) return 'ntfy';
  if (url.includes('api.telegram.org')) return 'telegram';
  return 'json';
}

/** Build the fetch request for a notification (pure, for tests). */
export function buildNotifyRequest(env, { title, text, tags = [] }) {
  const format = notifyFormat(env);
  const url = env.ZAM_NOTIFY_URL;
  if (format === 'ntfy') {
    return {
      url,
      init: {
        method: 'POST',
        headers: { Title: title, Tags: tags.join(',') || 'robot', 'Content-Type': 'text/plain; charset=utf-8' },
        body: text,
      },
    };
  }
  if (format === 'telegram') {
    return {
      url,
      init: {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.ZAM_TELEGRAM_CHAT_ID, text: `${title}\n\n${text}`, disable_web_page_preview: true }),
      },
    };
  }
  // Generic JSON: `text` works for Slack, `content` for Discord.
  return {
    url,
    init: {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, text: `${title}\n${text}`, content: `${title}\n${text}`, source: 'zam' }),
    },
  };
}

/** Send a notification. Never throws; returns true when the webhook accepted it. */
export async function notify(env, message) {
  if (!notifyConfigured(env)) return false;
  try {
    const { url, init } = buildNotifyRequest(env, message);
    const res = await fetch(url, init);
    if (!res.ok) console.error('ZAM: notify failed', res.status);
    return res.ok;
  } catch (err) {
    console.error('ZAM: notify error', err instanceof Error ? err.message : err);
    return false;
  }
}

export function formatQuestion(q) {
  const when = new Date(q.ts).toISOString().slice(0, 16).replace('T', ' ');
  const topic = q.topic ? ` [${q.topic}]` : '';
  const lang = q.lang && q.lang !== 'en' ? ` (${q.lang})` : '';
  return `${when} UTC${lang}${topic}: ${q.question}`;
}
