import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Quote, ChevronDown, ChevronUp, ArrowUpRight } from 'lucide-react';
import { FadeIn } from '../components/FadeIn';
import { TESTIMONIALS, type Testimonial } from '../data/testimonials';

function LinkedInIcon({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
      <circle cx="4" cy="4" r="2"/>
    </svg>
  );
}

/** Truncate a multi-paragraph quote to a single readable excerpt */
function excerpt(quote: string, maxLen = 160): string {
  const first = quote.split('\n\n')[0];
  return first.length <= maxLen ? first : first.slice(0, maxLen).trimEnd() + '…';
}

function TickerCard({ t }: { t: Testimonial }) {
  return (
    <a
      href={t.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex flex-col flex-shrink-0 w-80 p-5 rounded-2xl mx-3 transition-all duration-200"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid var(--border)',
        textDecoration: 'none',
        verticalAlign: 'top',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border-bright)';
        (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(34,211,238,0.04)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.03)';
      }}
    >
      <p
        className="text-sm font-light leading-relaxed flex-1 mb-3"
        style={{ color: 'var(--text-muted)' }}
      >
        "{excerpt(t.quote)}"
      </p>
      <div className="flex items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="min-w-0">
          <p className="text-xs font-semibold truncate" style={{ color: 'var(--text)' }}>{t.name}</p>
          <p className="text-[10px] font-light truncate" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>{t.title}</p>
        </div>
        <span
          className="text-[9px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
          style={{ background: 'var(--accent-glow)', border: '1px solid var(--border)', color: 'var(--accent)' }}
        >
          {t.date}
        </span>
      </div>
    </a>
  );
}

function TickerRow({ items, reverse = false, duration = 55 }: { items: Testimonial[]; reverse?: boolean; duration?: number }) {
  const tripled = [...items, ...items, ...items];
  return (
    <div className="overflow-hidden ticker-fade">
      <div
        className="ticker-track"
        style={{
          animationDirection: reverse ? 'reverse' : 'normal',
          animationDuration: `${duration}s`,
          display: 'flex',
          alignItems: 'stretch',
        }}
      >
        {tripled.map((t, i) => (
          <TickerCard key={i} t={t} />
        ))}
      </div>
    </div>
  );
}

function ExpandedCard({ t }: { t: Testimonial }) {
  const paragraphs = t.quote.split('\n\n');
  return (
    <a
      href={t.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col p-5 rounded-2xl transition-all duration-200"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', textDecoration: 'none' }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border-bright)';
        (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(34,211,238,0.04)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(255,255,255,0.03)';
      }}
    >
      <div className="flex-1 mb-4">
        {paragraphs.map((para, i) => (
          <p
            key={i}
            className="text-sm font-light leading-relaxed"
            style={{ color: 'var(--text-muted)', marginBottom: i < paragraphs.length - 1 ? '0.65rem' : 0 }}
          >
            {i === 0 ? `"${para}` : para}
            {i === paragraphs.length - 1 ? '"' : ''}
          </p>
        ))}
      </div>
      <div className="mt-auto pt-3 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--accent-glow)', border: '1px solid var(--accent)' }}
          >
            <LinkedInIcon size={10} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: 'var(--text)' }}>{t.name}</p>
            <p className="text-[10px] font-light truncate" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>{t.title}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
          <span
            className="text-[9px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full"
            style={{ background: 'var(--accent-glow)', border: '1px solid var(--border)', color: 'var(--accent)' }}
          >
            {t.relationship}
          </span>
          <span className="text-[9px] font-medium" style={{ color: 'var(--text-muted)', opacity: 0.5 }}>{t.date}</span>
        </div>
      </div>
    </a>
  );
}

export function TestimonialsTicker() {
  const [expanded, setExpanded] = useState(false);

  const row1 = TESTIMONIALS.slice(0, 6);
  const row2 = TESTIMONIALS.slice(6);

  return (
    <section
      className="relative py-14 overflow-hidden"
      style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}
    >
      {/* Background orb */}
      <div
        className="absolute pointer-events-none"
        style={{
          width: '600px', height: '600px',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10">
        {/* Header */}
        <FadeIn delay={0} y={20}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <Quote size={18} style={{ color: 'var(--accent)' }} />
              <h2
                className="font-black uppercase tracking-tight"
                style={{ fontSize: 'clamp(1.6rem, 4vw, 3rem)', color: 'var(--text)' }}
              >
                What People Say
              </h2>
              <span
                className="text-[10px] font-semibold px-2.5 py-1 rounded-full self-center"
                style={{ background: 'var(--accent-glow)', border: '1px solid var(--border)', color: 'var(--accent)' }}
              >
                {TESTIMONIALS.length} recommendations
              </span>
            </div>
            <a
              href="https://www.linkedin.com/in/mazghul/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium transition-colors duration-200 self-start sm:self-center"
              style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent)')}
              onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)')}
            >
              <LinkedInIcon size={12} />
              View on LinkedIn
              <ArrowUpRight size={11} />
            </a>
          </div>
        </FadeIn>
      </div>

      {/* Scrolling rows */}
      <div className="flex flex-col gap-4">
        <TickerRow items={row1} duration={60} />
        <TickerRow items={row2} reverse duration={50} />
      </div>

      {/* View all toggle */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10">
        <div className="flex justify-center mt-8">
          <motion.button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200"
            style={{
              background: 'var(--accent-glow)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
              cursor: 'pointer',
            }}
            whileHover={{ scale: 1.04, borderColor: 'var(--border-bright)' }}
            whileTap={{ scale: 0.97 }}
          >
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {expanded ? 'Collapse' : `Read all ${TESTIMONIALS.length} recommendations`}
          </motion.button>
        </div>

        {/* Expanded full grid */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8 pb-4">
                {TESTIMONIALS.map((t) => (
                  <ExpandedCard key={t.name} t={t} />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
