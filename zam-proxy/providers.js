/**
 * Model providers for ZAM. All are free tiers:
 *   - "groq":       Groq API (needs the GROQ_API_KEY secret).
 *   - "workers-ai": Cloudflare Workers AI through the `AI` binding (no key).
 *
 * Whatever the provider, the worker returns the same SSE format to the
 * browser (OpenAI-style chunks with only `choices[0].delta.content`, then
 * `data: [DONE]`). Reasoning text from reasoning models is never forwarded.
 */

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const DEFAULTS = {
  PROVIDER: 'groq',
  GROQ_MODEL: 'openai/gpt-oss-120b',
  WORKERS_AI_MODEL: '@cf/openai/gpt-oss-120b',
  FALLBACK: 'workers-ai',
  REASONING_EFFORT: 'low',
  FIT_CHECK_REASONING_EFFORT: 'medium',
};

/** Read provider settings from Worker env vars, with safe defaults. */
export function readConfig(env = {}) {
  const provider = (env.ZAM_PROVIDER || DEFAULTS.PROVIDER).trim();
  const fallback = (env.ZAM_FALLBACK || DEFAULTS.FALLBACK).trim();
  return {
    provider,
    fallback: fallback === provider ? 'none' : fallback,
    groqModel: (env.ZAM_GROQ_MODEL || DEFAULTS.GROQ_MODEL).trim(),
    workersAiModel: (env.ZAM_WORKERS_AI_MODEL || DEFAULTS.WORKERS_AI_MODEL).trim(),
    reasoningEffort: (env.ZAM_REASONING_EFFORT || DEFAULTS.REASONING_EFFORT).trim(),
    // Fit checks weigh many requirements against skill levels; a little more thinking helps.
    fitCheckReasoningEffort: (env.ZAM_FIT_CHECK_REASONING_EFFORT || DEFAULTS.FIT_CHECK_REASONING_EFFORT).trim(),
  };
}

/** Human-readable label of the model, used in the prompt ("how does ZAM work?"). */
export function modelLabel(cfg) {
  return cfg.provider === 'workers-ai'
    ? `${cfg.workersAiModel.replace(/^@cf\//, '')} on Cloudflare Workers AI`
    : `${cfg.groqModel} through Groq`;
}

/** Order in which providers are tried. */
export function providerChain(cfg, env = {}) {
  const chain = [cfg.provider];
  if (cfg.fallback && cfg.fallback !== 'none') chain.push(cfg.fallback);
  return chain.filter((p) => {
    if (p === 'groq') return !!env.GROQ_API_KEY;
    if (p === 'workers-ai') return !!env.AI;
    return false;
  });
}

/** Groq request body. Parameters are model-aware, since not all models accept the same ones. */
export function groqBody(cfg, messages, maxTokens) {
  const body = {
    model: cfg.groqModel,
    messages,
    max_tokens: maxTokens,
    temperature: 0.5,
    stream: true,
  };
  if (/gpt-oss/.test(cfg.groqModel)) {
    body.reasoning_effort = cfg.reasoningEffort;
    body.include_reasoning = false;
  } else if (/qwen/.test(cfg.groqModel)) {
    body.reasoning_format = 'hidden';
  }
  return body;
}

/**
 * Call one provider. Resolves to a ReadableStream of normalised SSE bytes, or
 * throws an Error whose message is safe to log (never sent to the browser).
 */
export async function callProvider(name, cfg, env, messages, maxTokens) {
  if (name === 'groq') {
    const res = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
      },
      body: JSON.stringify(groqBody(cfg, messages, maxTokens)),
    });
    if (!res.ok || !res.body) {
      const detail = (await res.text().catch(() => '')).slice(0, 300);
      throw new Error(`groq ${res.status}: ${detail}`);
    }
    return res.body.pipeThrough(normaliseSSE());
  }

  if (name === 'workers-ai') {
    const result = await env.AI.run(cfg.workersAiModel, {
      messages,
      max_tokens: maxTokens,
      temperature: 0.5,
      stream: true,
    });
    if (result instanceof ReadableStream) return result.pipeThrough(normaliseSSE());
    // Some models ignore `stream` and return a plain object.
    return textToSSEStream(extractText(result));
  }

  throw new Error(`unknown provider: ${name}`);
}

// ── SSE normalisation ────────────────────────────────────────────────────────

const encoder = new TextEncoder();

export function sseChunk(text) {
  return encoder.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\n`);
}
const SSE_DONE = encoder.encode('data: [DONE]\n\n');

/**
 * Pull visible answer text out of one upstream event, whatever its shape:
 * OpenAI chat chunks, Workers AI `{ response }`, or Responses-API deltas.
 * Reasoning fields are ignored on purpose.
 */
export function extractText(evt) {
  if (!evt || typeof evt !== 'object') return '';
  const choice = Array.isArray(evt.choices) ? evt.choices[0] : undefined;
  if (choice) {
    if (typeof choice.delta?.content === 'string') return choice.delta.content;
    if (typeof choice.message?.content === 'string') return choice.message.content;
    if (typeof choice.text === 'string') return choice.text;
    return '';
  }
  if (evt.type === 'response.output_text.delta' && typeof evt.delta === 'string') return evt.delta;
  if (typeof evt.response === 'string') return evt.response;
  return '';
}

/** TransformStream: upstream SSE bytes in, normalised SSE bytes out. */
export function normaliseSSE() {
  const decoder = new TextDecoder();
  let buffer = '';
  let done = false;

  const handleLine = (line, controller) => {
    if (done || !line.startsWith('data:')) return;
    const data = line.slice(5).trim();
    if (!data) return;
    if (data === '[DONE]') {
      done = true;
      controller.enqueue(SSE_DONE);
      return;
    }
    try {
      const text = extractText(JSON.parse(data));
      if (text) controller.enqueue(sseChunk(text));
    } catch {
      // ignore malformed lines
    }
  };

  return new TransformStream({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) handleLine(line.replace(/\r$/, ''), controller);
    },
    flush(controller) {
      buffer += decoder.decode();
      if (buffer) handleLine(buffer.replace(/\r$/, ''), controller);
      if (!done) controller.enqueue(SSE_DONE);
    },
  });
}

/** One-shot text as a normalised SSE stream. */
export function textToSSEStream(text) {
  return new ReadableStream({
    start(controller) {
      if (text) controller.enqueue(sseChunk(text));
      controller.enqueue(SSE_DONE);
      controller.close();
    },
  });
}

// ── "Ask Maz" marker ─────────────────────────────────────────────────────────
// The model ends a reply with [ASK_MAZ: topic] when its knowledge didn't cover
// the question. This filter removes the marker from the stream (the visitor
// never sees it) and reports it once the reply is complete.

const MARKER = '[ASK_MAZ';
const MARKER_RE = /\s*\[ASK_MAZ(?::\s*([^\]\n]{0,200}))?\]/g;
const MAX_MARKER_LEN = 220;

/** Split text into what is safe to show now and what must be held back (a possible marker start). */
export function splitMarkerTail(text) {
  const i = text.lastIndexOf('[');
  if (i === -1) return [text, ''];
  const tail = text.slice(i);
  const couldBeMarker = tail.length < MARKER.length
    ? MARKER.startsWith(tail)
    : tail.startsWith(MARKER) && !tail.includes(']') && tail.length < MAX_MARKER_LEN;
  return couldBeMarker ? [text.slice(0, i), tail] : [text, ''];
}

/**
 * TransformStream over normalised SSE: strips [ASK_MAZ...] markers and calls
 * onDone({ flagged, topics, text }) when the reply ends.
 */
export function askMazFilter(onDone = () => {}) {
  const decoder = new TextDecoder();
  let buffer = '';
  let pending = '';
  let full = '';
  const topics = [];
  let flagged = false;
  let finished = false;

  const stripMarkers = () => {
    pending = pending.replace(MARKER_RE, (_, topic) => {
      flagged = true;
      if (topic && topic.trim()) topics.push(topic.trim());
      return '';
    });
  };

  const emitSafe = (controller, final) => {
    stripMarkers();
    let out;
    if (final) {
      // An unterminated marker at the very end still counts.
      const i = pending.indexOf(MARKER);
      if (i !== -1) {
        flagged = true;
        const topic = pending.slice(i + MARKER.length).replace(/^:\s*/, '').trim();
        if (topic) topics.push(topic);
        pending = pending.slice(0, i);
      }
      out = pending.replace(/\s+$/, '');
      pending = '';
    } else {
      [out, pending] = splitMarkerTail(pending);
      // Hold back trailing whitespace too, so a marker at the end leaves no dangling space.
      const ws = out.match(/\s+$/);
      if (ws) {
        pending = ws[0] + pending;
        out = out.slice(0, -ws[0].length);
      }
    }
    if (out) {
      full += out;
      controller.enqueue(sseChunk(out));
    }
  };

  const finish = (controller) => {
    if (finished) return;
    finished = true;
    emitSafe(controller, true);
    controller.enqueue(SSE_DONE);
    try {
      onDone({ flagged, topics, text: full });
    } catch {
      // never break the reply because of logging
    }
  };

  return new TransformStream({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (finished || !line.startsWith('data: ')) continue;
        const data = line.slice(6).trim();
        if (data === '[DONE]') {
          finish(controller);
          continue;
        }
        try {
          const text = JSON.parse(data).choices?.[0]?.delta?.content ?? '';
          if (text) {
            pending += text;
            emitSafe(controller, false);
          }
        } catch {
          // ignore
        }
      }
    },
    flush(controller) {
      finish(controller);
    },
  });
}
