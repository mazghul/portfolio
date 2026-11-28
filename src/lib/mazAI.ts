// ── ZAM client ──────────────────────────────────────────────────────────────
// ZAM's brain (system prompt, Maz's profile, model choice) lives in the
// Cloudflare Worker in `zam-proxy/`. The browser only sends the conversation.
// To change what ZAM knows, edit `zam-proxy/profile.js` and redeploy the worker.

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

// Keep in step with zam-proxy/validate.js (the worker rejects anything bigger).
const MAX_TURNS = 12;
const MAX_USER_CHARS = 10_000;
const MAX_ASSISTANT_CHARS = 4_000;
const MAX_TOTAL_CHARS = 20_000;
const SUPPORTED_LANGS = new Set(['en', 'ar', 'de', 'fr', 'ta']);

const proxyUrl = (import.meta.env.VITE_ZAM_PROXY_URL as string | undefined)?.trim() || '';

/** True when the site is wired to the ZAM worker (live AI answers). */
export function isZamLive(): boolean {
  return !!proxyUrl;
}

/** Trim the conversation to what the worker accepts: recent turns, capped sizes, ending with the user. */
export function buildHistory(turns: ChatTurn[]): ChatTurn[] {
  const cleaned = turns
    .filter((t) => t.content.trim())
    .map((t) => ({
      role: t.role,
      content: t.content.slice(0, t.role === 'user' ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS),
    }))
    .slice(-MAX_TURNS);

  // Drop the oldest turns until the total fits, always keeping the latest question.
  let total = cleaned.reduce((n, t) => n + t.content.length, 0);
  while (cleaned.length > 1 && total > MAX_TOTAL_CHARS) {
    total -= cleaned.shift()!.content.length;
  }
  return cleaned;
}

/** Stream ZAM's answer for a conversation whose last turn is the visitor's question. */
export async function askMaz(
  turns: ChatTurn[],
  onToken: (token: string) => void,
  lang = 'en'
): Promise<string> {
  const question = [...turns].reverse().find((t) => t.role === 'user')?.content ?? '';

  // No worker configured (e.g. local dev without `wrangler dev`): offline answers.
  if (!proxyUrl) {
    const fb = fallbackAnswer(question);
    onToken(fb);
    return fb;
  }

  const shortLang = lang.slice(0, 2).toLowerCase();

  try {
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: buildHistory(turns),
        ...(SUPPORTED_LANGS.has(shortLang) ? { lang: shortLang } : {}),
      }),
    });

    if (response.status === 429) {
      // The worker sends a friendly message in the visitor's language with the real reset time
      const data = (await response.json().catch(() => null)) as { message?: string } | null;
      const msg = data?.message || "I've had a lot of questions and need a short break. Please try again later, or email the real Maz at mazghul@gmail.com.";
      onToken(msg);
      return msg;
    }
    if (!response.ok) throw new Error(`ZAM error ${response.status}`);

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';
    let full = '';

    const handleLine = (line: string) => {
      if (!line.startsWith('data: ')) return;
      const data = line.slice(6).trim();
      if (!data || data === '[DONE]') return;
      try {
        const parsed = JSON.parse(data) as { choices?: { delta?: { content?: string } }[] };
        const token = parsed.choices?.[0]?.delta?.content ?? '';
        if (token) {
          full += token;
          onToken(token);
        }
      } catch {
        // skip malformed SSE lines
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      lines.forEach(handleLine);
    }
    if (buffer) handleLine(buffer);

    if (full) return full;
    throw new Error('Empty answer');
  } catch (err) {
    console.warn('ZAM request failed:', err instanceof Error ? err.message : err);
    const fb = fallbackAnswer(question);
    onToken(fb);
    return fb;
  }
}

// ── Offline fallback (no worker configured, or the worker is down) ──────────
// Short, factual answers only. Keep in line with zam-proxy/profile.js.
function fallbackAnswer(q: string): string {
  const t = q.toLowerCase();
  const offline = "(My AI is offline right now, so this is a short saved answer.) ";
  if (/zam/.test(t))
    return offline + "ZAM is MAZ spelled backwards. I'm the AI version of Maz on his portfolio, answering questions about his work. I can make mistakes.";
  if (/fuze|white.?label|head of engineering|current|\bnow\b/.test(t))
    return offline + "I'm Head of Engineering at Fuze Holdings in Dubai. I proposed one white-label React Native platform to replace four copied codebases and led the build. It now runs eight live apps, and I lead a team of 10.";
  if (/carbon|alertive|health|billing/.test(t))
    return offline + "From 2021 to 2023 I worked on remote patient monitoring at Alertive Healthcare, which Carbon Health acquired in September 2021. I built the Android patient app, much of the AWS backend, and rebuilt billing around each patient's own 30-day cycle.";
  if (/\bads\b|adss|trading|fintech|corsica|ferr/.test(t))
    return offline + "On contract, I built the Cash Equities product inside the ADSS trading app (MVP in under three months, 95% test coverage) and rewrote the Corsica Ferries app in TypeScript, including Bluetooth cabin unlocking.";
  if (/skill|stack|tech|react|kotlin|swift|node|aws/.test(t))
    return offline + "I work mainly with React Native, Expo, TypeScript, Kotlin and Swift on mobile, React and Next.js on the web, and Node.js, GraphQL and AWS on the backend.";
  if (/contact|email|phone|reach|hire|available|salary|notice/.test(t))
    return offline + "The best way to reach the real me is mazghul@gmail.com or +971 54 572 2994. I'm based in Abu Dhabi, UAE.";
  return offline + "I'm an engineering leader with 10+ years across mobile, web and backend, currently Head of Engineering at Fuze Holdings. For anything specific, email mazghul@gmail.com.";
}
