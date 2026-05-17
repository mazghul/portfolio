import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Bot, Mic, MicOff, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { askMaz } from '../lib/mazAI';

interface Message {
  id: number;
  role: 'user' | 'maz';
  text: string;
  streaming?: boolean;
}

const MAZ_WHATSAPP = '+971545722994';

/** Returns true if the message is hiring/availability related */
function isHiringIntent(text: string) {
  return /hire|available|join|start|role|opportunity|interview|talk|meet|contact|whatsapp|email|reach|connect|work together|notice/i.test(text);
}

/** Build a pre-filled WhatsApp link with conversation context */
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

// Web Speech API minimal types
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

const SUGGESTIONS = [
  'Are you open to new roles?',
  'What apps have you shipped?',
  'How big a team have you led?',
  'What is your React Native experience?',
  'Tell me about Corsica Ferries',
  'What cloud platforms do you use?',
];

const hasApiKey = () => {
  const k = import.meta.env.VITE_GROQ_API_KEY as string | undefined;
  return !!k && k !== 'your_groq_api_key_here';
};

export function AskMaz() {
  const [open, setOpen] = useState(false);
  const nextId = useRef(0);
  const [messages, setMessages] = useState<Message[]>([{
    id: nextId.current++,
    role: 'maz',
    text: "Hey! 👋 I'm Maz — ask me anything about my work, background, or availability.",
  }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Allow any element on the page to open ZAM via: dispatchEvent(new CustomEvent('zam:open'))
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

    setMessages((prev) => [
      ...prev,
      { id: userId, role: 'user', text: q },
      { id: mazId,  role: 'maz',  text: '', streaming: true },
    ]);

    try {
      await askMaz(q, (token) => {
        setMessages((prev) =>
          prev.map((m) => m.id === mazId ? { ...m, text: m.text + token } : m)
        );
      });
    } catch {
      // askMaz never throws — errors fall back to keyword answers
    } finally {
      setMessages((prev) =>
        prev.map((m) => m.id === mazId ? { ...m, streaming: false } : m)
      );
      setBusy(false);
      // Show WhatsApp CTA after hiring/availability questions
      if (isHiringIntent(q)) setShowWhatsApp(true);
    }
  }, [busy]);

  const toggleMic = useCallback(async () => {
    setMicError(null);

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    if (!speechSupported) {
      setMicError('Voice input requires Chrome or Safari.');
      return;
    }

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMicError('Microphone access denied. Allow it in browser settings.');
      return;
    }

    const Ctor: new () => ISpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = true;
    rec.onstart = () => setListening(true);
    rec.onresult = (e: SpeechRecognitionEvent) => {
      const t = Array.from({ length: Object.keys(e.results).length }, (_, i) =>
        e.results[i][0].transcript
      ).join('');
      setInput(t);
    };
    rec.onend = () => {
      setListening(false);
      setInput((cur) => { if (cur.trim()) setTimeout(() => send(cur), 150); return cur; });
    };
    rec.onerror = () => { setListening(false); setMicError('Could not capture audio. Try again.'); };
    recognitionRef.current = rec;
    rec.start();
  }, [listening, speechSupported, send]);

  return (
    <>
      {/* Floating button */}
      <motion.button
        type="button"
        className="fixed bottom-6 right-6 z-[200] w-14 h-14 rounded-full flex items-center justify-center btn-cyan shadow-lg"
        style={{ boxShadow: '0 0 24px rgba(34,211,238,0.35)' }}
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.93 }}
        aria-label="Ask ZAM"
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
              border: '1px solid rgba(34,211,238,0.2)',
              boxShadow: '0 0 60px rgba(34,211,238,0.1), 0 24px 48px rgba(0,0,0,0.6)',
              maxHeight: '560px',
            }}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: '1px solid rgba(34,211,238,0.1)' }}>
              <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(34,211,238,0.12)', border: '1px solid rgba(34,211,238,0.3)' }}>
                <Bot size={18} style={{ color: 'var(--accent)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm" style={{ color: 'var(--text)' }}>Maz <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '11px' }}>· via ZAM</span></p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />
                  <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                    AI · {hasApiKey() ? 'Groq · Llama 3.1' : 'keyword fallback — add API key'}
                  </p>
                </div>
              </div>
              {hasApiKey() && (
                <span className="flex items-center gap-1 text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                  style={{ background: 'rgba(34,211,238,0.07)', border: '1px solid rgba(34,211,238,0.18)', color: 'var(--accent)' }}>
                  <Zap size={9} />
                  Live
                </span>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3" style={{ minHeight: 0 }}>
              {messages.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[85%] px-4 py-2.5 text-sm font-light leading-relaxed"
                    style={m.role === 'user'
                      ? { background: 'rgba(34,211,238,0.15)', border: '1px solid rgba(34,211,238,0.25)', color: 'var(--text)', borderRadius: '16px 16px 4px 16px' }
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
                    {/* Blinking cursor while streaming */}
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
              {/* WhatsApp CTA — appears after hiring-intent messages */}
              <AnimatePresence>
                {showWhatsApp && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="mx-1 mb-1 rounded-2xl p-3 flex items-center gap-3"
                    style={{
                      background: 'rgba(37,211,102,0.07)',
                      border: '1px solid rgba(37,211,102,0.25)',
                    }}
                  >
                    {/* WhatsApp icon */}
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(37,211,102,0.12)', border: '1px solid rgba(37,211,102,0.3)' }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="#25D366">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold" style={{ color: '#25D366' }}>
                        Message Maz on WhatsApp
                      </p>
                      <p className="text-[10px] font-light" style={{ color: 'var(--text-muted)' }}>
                        Opens with your conversation context pre-filled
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
                      Open
                    </motion.a>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={endRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 2 && (
              <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)}
                    className="text-[11px] px-3 py-1 rounded-full cursor-pointer transition-all duration-150"
                    style={{ background: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.2)', color: 'var(--accent)' }}>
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
                  style={{ background: 'rgba(34,211,238,0.05)', borderTop: '1px solid rgba(34,211,238,0.1)' }}>
                  <motion.div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#ef4444' }}
                    animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
                  <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Listening… speak now</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input row */}
            <div className="flex items-center gap-2 px-4 py-3"
              style={{ borderTop: (listening || micError) ? 'none' : '1px solid rgba(34,211,238,0.1)' }}>
              <input
                type="text"
                placeholder={listening ? 'Listening…' : 'Ask me anything…'}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !busy) send(input); }}
                disabled={busy}
                className="flex-1 bg-transparent text-sm outline-none"
                style={{ color: 'var(--text)', fontFamily: 'Kanit, sans-serif' }}
              />

              {/* Mic */}
              <motion.button
                type="button" onClick={toggleMic}
                title={!speechSupported ? 'Voice requires Chrome/Safari' : listening ? 'Stop' : 'Speak'}
                className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  background: listening ? 'rgba(239,68,68,0.18)' : speechSupported ? 'rgba(34,211,238,0.08)' : 'rgba(255,255,255,0.04)',
                  border: listening ? '1px solid rgba(239,68,68,0.5)' : speechSupported ? '1px solid rgba(34,211,238,0.25)' : '1px solid var(--border)',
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
