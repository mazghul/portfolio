import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Bot, Mic, MicOff, Zap, User, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { askMaz, isZamLive, type ChatTurn } from '../lib/mazAI';

interface Message {
  id: number;
  role: 'user' | 'maz';
  text: string;
  streaming?: boolean;
  /** UI-only message (greeting, lead confirmation): not sent to the model */
  local?: boolean;
}

interface LeadData {
  name: string;
  email: string;
}

const MAZ_WHATSAPP = '+971545722994';

function isHiringIntent(text: string) {
  return /hire|available|join|start|role|opportunity|interview|talk|meet|contact|whatsapp|email|reach|connect|work together|notice/i.test(text);
}

function buildWhatsAppLink(messages: Message[]) {
  const userLines = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.text)
    .slice(-3)
    .join(' / ');
  const pretext = userLines
    ? `Hi Maz, I was chatting with ZAM about: "${userLines}". I'd like to connect!`
    : `Hi Maz, I came across your portfolio and I'd like to connect!`;
  return `https://wa.me/${MAZ_WHATSAPP.replace(/\D/g, '')}?text=${encodeURIComponent(pretext)}`;
}

/** POST lead to a configurable webhook (Cloudflare Worker, Formspree, n8n, etc.) */
async function submitLead(lead: LeadData, context: string) {
  const webhookUrl = import.meta.env.VITE_LEAD_WEBHOOK_URL as string | undefined;
  if (!webhookUrl?.trim()) return;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: lead.name,
        email: lead.email,
        context,
        source: 'ZAM portfolio chat',
        timestamp: new Date().toISOString(),
        url: window.location.href,
      }),
    });
  } catch {
    // Silent — lead webhook failure should never break the chat UX
  }
}

interface SpeechRecognitionResultItem { transcript: string }
interface SpeechRecognitionEvent extends Event {
  readonly results: { [i: number]: { [i: number]: SpeechRecognitionResultItem } };
}
interface ISpeechRecognition extends EventTarget {
  lang: string; continuous: boolean; interimResults: boolean;
  onstart: (() => void) | null;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void; stop(): void;
}
declare global {
  interface Window {
    SpeechRecognition: new () => ISpeechRecognition;
    webkitSpeechRecognition: new () => ISpeechRecognition;
  }
}

export function AskMaz() {
  const { t, i18n } = useTranslation();
  const suggestions = t('zam.suggestions', { returnObjects: true }) as string[];

  const [open, setOpen] = useState(false);
  const nextId = useRef(1); // id 0 is the greeting
  const [messages, setMessages] = useState<Message[]>([{
    id: 0,
    role: 'maz',
    text: t('zam.greeting'),
    local: true,
  }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  // Lead capture state
  const [leadStep, setLeadStep] = useState<'idle' | 'prompting' | 'captured'>('idle');
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, leadStep]);

  // Grow the input with its content (up to its max height), shrink after sending
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [input, open]);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('zam:open', handler);
    return () => window.removeEventListener('zam:open', handler);
  }, []);

  const send = useCallback(async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setInput('');
    setMicError(null);
    setBusy(true);

    const userId = nextId.current++;
    const mazId  = nextId.current++;

    // Conversation so far (model-visible turns only) plus the new question
    const history: ChatTurn[] = [
      ...messages
        .filter((m) => !m.local && m.text.trim())
        .map((m): ChatTurn => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text })),
      { role: 'user', content: q },
    ];

    setMessages((prev) => [
      ...prev,
      { id: userId, role: 'user', text: q },
      { id: mazId,  role: 'maz',  text: '', streaming: true },
    ]);

    try {
      await askMaz(history, (token) => {
        setMessages((prev) =>
          prev.map((m) => m.id === mazId ? { ...m, text: m.text + token } : m)
        );
      }, i18n.language);
    } catch {
      // askMaz never throws — errors fall back to keyword answers
    } finally {
      setMessages((prev) =>
        prev.map((m) => m.id === mazId ? { ...m, streaming: false } : m)
      );
      setBusy(false);
      if (isHiringIntent(q) && leadStep === 'idle') {
        setShowWhatsApp(true);
        setLeadStep('prompting');
      }
    }
  }, [busy, leadStep, messages, i18n.language]);

  const submitLeadForm = useCallback(async () => {
    if (!leadName.trim() || !leadEmail.trim()) return;
    setLeadSubmitting(true);
    const context = messages
      .filter((m) => m.role === 'user')
      .map((m) => m.text)
      .slice(-5)
      .join(' | ');
    await submitLead({ name: leadName.trim(), email: leadEmail.trim() }, context);
    setLeadStep('captured');
    setLeadSubmitting(false);
    // Add a friendly confirmation message from Maz
    setMessages((prev) => [
      ...prev,
      {
        id: nextId.current++,
        role: 'maz',
        text: `Thanks ${leadName.trim()}! I'll be in touch at ${leadEmail.trim()} 🙌 You can also reach me directly at mazghul@gmail.com or via WhatsApp below.`,
        local: true,
      },
    ]);
  }, [leadName, leadEmail, messages]);

  const toggleMic = useCallback(async () => {
    setMicError(null);

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    if (!speechSupported) {
      setMicError(t('zam.voiceNotSupported'));
      return;
    }

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMicError(t('zam.micDenied'));
      return;
    }

    const Ctor: new () => ISpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = true;

    let didSend = false;

    rec.onstart = () => setListening(true);
    rec.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = Array.from({ length: Object.keys(e.results).length }, (_, i) =>
        e.results[i][0].transcript
      ).join('');
      setInput(transcript);
    };
    rec.onend = () => {
      setListening(false);
      if (didSend) return;
      didSend = true;
      setInput((cur) => { if (cur.trim()) setTimeout(() => send(cur), 150); return cur; });
    };
    rec.onerror = () => {
      didSend = true;
      setListening(false);
      setMicError(t('zam.micError'));
    };
    recognitionRef.current = rec;
    rec.start();
  }, [listening, speechSupported, send, t]);

  return (
    <>
      {/* Floating button */}
      <motion.button
        type="button"
        className="fixed bottom-6 right-6 z-[200] w-14 h-14 rounded-full flex items-center justify-center btn-cyan shadow-lg"
        style={{ boxShadow: '0 0 24px var(--accent-glow-strong)' }}
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.93 }}
        aria-label={t('nav.askZam')}
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><X size={22} /></motion.span>
            : <motion.span key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}><MessageCircle size={22} /></motion.span>
          }
        </AnimatePresence>
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed bottom-24 right-6 z-[200] w-[340px] sm:w-[390px] flex flex-col rounded-3xl overflow-hidden"
            style={{
              background: '#0D1117',
              border: '1px solid var(--border)',
              boxShadow: '0 0 60px var(--accent-glow), 0 24px 48px rgba(0,0,0,0.6)',
              maxHeight: '580px',
            }}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
              <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--accent-glow)', border: '1px solid var(--border-bright)' }}>
                <Bot size={18} style={{ color: 'var(--accent)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate" style={{ color: 'var(--text)' }}>
                  ZAM <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '11px' }}>· {t('zam.aiVersion')}</span>
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />
                  <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                    AI · {t('zam.mistakes')}{isZamLive() ? '' : ` · ${t('zam.fallback')}`}
                  </p>
                </div>
              </div>
              {isZamLive() && (
                <span className="flex items-center gap-1 text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{ background: 'var(--accent-glow)', border: '1px solid var(--border)', color: 'var(--accent)' }}>
                  <Zap size={9} />
                  {t('zam.liveLabel')}
                </span>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3" style={{ minHeight: 0 }}>
              {messages.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[85%] px-4 py-2.5 text-sm font-light leading-relaxed whitespace-pre-wrap break-words"
                    style={m.role === 'user'
                      ? { background: 'var(--accent-glow)', border: '1px solid var(--border-bright)', color: 'var(--text)', borderRadius: '16px 16px 4px 16px' }
                      : { background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', color: 'var(--text-muted)', borderRadius: '16px 16px 16px 4px' }
                    }
                  >
                    {m.text || (m.streaming && (
                      <span className="flex items-center gap-1">
                        {[0, 1, 2].map((n) => (
                          <motion.span key={n} className="w-1.5 h-1.5 rounded-full inline-block"
                            style={{ background: 'var(--accent)' }}
                            animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: n * 0.15 }} />
                        ))}
                      </span>
                    ))}
                    {m.streaming && m.text && (
                      <motion.span
                        className="inline-block w-0.5 h-3.5 ml-0.5 align-middle"
                        style={{ background: 'var(--accent)' }}
                        animate={{ opacity: [1, 0, 1] }}
                        transition={{ duration: 0.7, repeat: Infinity }}
                      />
                    )}
                  </div>
                </motion.div>
              ))}

              {/* ── Lead capture form ────────────────────────────────────────── */}
              <AnimatePresence>
                {leadStep === 'prompting' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.25 }}
                    className="mx-1 rounded-2xl p-4 flex flex-col gap-3"
                    style={{
                      background: 'var(--accent-glow)',
                      border: '1px solid var(--border-bright)',
                    }}
                  >
                    <p className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                      Leave your details and I'll follow up personally
                    </p>

                    {/* Name */}
                    <div className="relative">
                      <User
                        size={13}
                        className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        type="text"
                        placeholder="Your name"
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none"
                        style={{
                          background: 'rgba(255,255,255,0.06)',
                          border: '1px solid var(--border)',
                          color: 'var(--text)',
                          fontFamily: 'Kanit, sans-serif',
                        }}
                        onKeyDown={(e) => { if (e.key === 'Enter') submitLeadForm(); }}
                      />
                    </div>

                    {/* Email */}
                    <div className="relative">
                      <Mail
                        size={13}
                        className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ color: 'var(--text-muted)' }}
                      />
                      <input
                        type="email"
                        placeholder="your@email.com"
                        value={leadEmail}
                        onChange={(e) => setLeadEmail(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none"
                        style={{
                          background: 'rgba(255,255,255,0.06)',
                          border: '1px solid var(--border)',
                          color: 'var(--text)',
                          fontFamily: 'Kanit, sans-serif',
                        }}
                        onKeyDown={(e) => { if (e.key === 'Enter') submitLeadForm(); }}
                      />
                    </div>

                    <div className="flex gap-2">
                      <motion.button
                        type="button"
                        onClick={submitLeadForm}
                        disabled={!leadName.trim() || !leadEmail.trim() || leadSubmitting}
                        className="flex-1 py-2 rounded-xl text-xs font-bold transition-all"
                        style={{
                          background: leadName.trim() && leadEmail.trim() ? 'var(--accent)' : 'rgba(255,255,255,0.06)',
                          color: leadName.trim() && leadEmail.trim() ? '#070B0F' : 'var(--text-muted)',
                          cursor: leadName.trim() && leadEmail.trim() ? 'pointer' : 'default',
                        }}
                        whileTap={{ scale: 0.97 }}
                      >
                        {leadSubmitting ? 'Sending…' : 'Send details →'}
                      </motion.button>
                      <button
                        type="button"
                        onClick={() => setLeadStep('captured')}
                        className="px-3 py-2 rounded-xl text-xs"
                        style={{ color: 'var(--text-muted)', background: 'transparent' }}
                      >
                        Skip
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* WhatsApp CTA */}
              <AnimatePresence>
                {showWhatsApp && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
                    className="mx-1 mb-1 rounded-2xl p-3 flex items-center gap-3"
                    style={{
                      background: 'rgba(37,211,102,0.07)',
                      border: '1px solid rgba(37,211,102,0.25)',
                    }}
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(37,211,102,0.12)', border: '1px solid rgba(37,211,102,0.3)' }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold" style={{ color: '#25D366' }}>
                        {t('zam.whatsapp')}
                      </p>
                      <p className="text-[10px] font-light" style={{ color: 'var(--text-muted)' }}>
                        {t('zam.whatsappDesc')}
                      </p>
                    </div>
                    <motion.a
                      href={buildWhatsAppLink(messages)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold"
                      style={{ background: '#25D366', color: '#fff' }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      {t('zam.whatsappOpen')}
                    </motion.a>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={endRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 2 && (
              <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                {suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)}
                    className="text-[11px] px-3 py-1 rounded-full cursor-pointer transition-all duration-150"
                    style={{ background: 'var(--accent-glow)', border: '1px solid var(--border)', color: 'var(--accent)' }}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Mic error */}
            <AnimatePresence>
              {micError && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className="px-4 py-2 text-[11px] font-medium"
                  style={{ background: 'rgba(239,68,68,0.07)', borderTop: '1px solid rgba(239,68,68,0.15)', color: '#f87171' }}>
                  {micError}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Listening bar */}
            <AnimatePresence>
              {listening && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className="px-4 py-2 flex items-center gap-2"
                  style={{ background: 'var(--accent-glow)', borderTop: '1px solid var(--border)' }}>
                  <motion.div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#ef4444' }}
                    animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    {t('zam.listeningBanner')}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input row */}
            <div className="flex items-center gap-2 px-4 py-3"
              style={{ borderTop: (listening || micError) ? 'none' : '1px solid var(--border)' }}>
              <textarea
                ref={inputRef}
                rows={1}
                placeholder={listening ? t('zam.listeningPlaceholder') : t('zam.placeholder')}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  // Enter sends, Shift+Enter adds a new line (pasted job descriptions keep theirs)
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    if (!busy) send(input);
                  }
                }}
                disabled={busy}
                maxLength={10000}
                className="flex-1 bg-transparent text-sm outline-none resize-none leading-relaxed"
                style={{ color: 'var(--text)', fontFamily: 'Kanit, sans-serif', maxHeight: '120px', overflowY: 'auto' }}
              />

              {/* Mic */}
              <motion.button
                type="button" onClick={toggleMic}
                title={!speechSupported ? t('zam.voiceNotSupported') : listening ? 'Stop' : 'Speak'}
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  background: listening ? 'rgba(239,68,68,0.18)' : speechSupported ? 'var(--accent-glow)' : 'rgba(255,255,255,0.04)',
                  border: listening ? '1px solid rgba(239,68,68,0.5)' : speechSupported ? '1px solid var(--border)' : '1px solid var(--border)',
                  color: listening ? '#ef4444' : speechSupported ? 'var(--accent)' : 'var(--text-muted)',
                  cursor: speechSupported ? 'pointer' : 'not-allowed',
                  opacity: speechSupported ? 1 : 0.4,
                  transition: 'all 0.2s ease',
                }}
                whileHover={speechSupported ? { scale: 1.12 } : {}}
                whileTap={speechSupported ? { scale: 0.9 } : {}}
              >
                {listening ? <MicOff size={15} /> : <Mic size={15} />}
              </motion.button>

              {/* Send */}
              <motion.button
                type="button" onClick={() => send(input)} disabled={!input.trim() || busy}
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  background: input.trim() && !busy ? 'var(--accent)' : 'rgba(255,255,255,0.06)',
                  color: input.trim() && !busy ? '#070B0F' : 'var(--text-muted)',
                  border: 'none', transition: 'all 0.2s ease',
                  cursor: input.trim() && !busy ? 'pointer' : 'default',
                }}
                whileHover={input.trim() && !busy ? { scale: 1.1 } : {}}
                whileTap={input.trim() && !busy ? { scale: 0.9 } : {}}
              >
                <Send size={14} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
