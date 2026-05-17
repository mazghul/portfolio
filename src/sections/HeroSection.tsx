import { motion } from 'framer-motion';
import { ChevronDown, Bot, Sparkles } from 'lucide-react';
import { FadeIn } from '../components/FadeIn';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { openZAM } from '../lib/openZAM';

const STATS = [
  { to: 10, suffix: '+', label: 'Years' },
  { to: 20, suffix: '+', label: 'Apps Shipped' },
  { to: 10, suffix: '+', label: 'Engineers Led' },
  { to: 4, suffix: '', label: 'Industries' },
];

const NAME_WORDS = ['Mazhar', 'Syed Asan'];

const wordVariants = {
  hidden: { y: '110%', opacity: 0 },
  visible: (i: number) => ({
    y: '0%',
    opacity: 1,
    transition: { delay: 0.1 + i * 0.18, duration: 0.75, ease: 'easeOut' as const },
  }),
};

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden pt-16"
    >
      {/* Orbs */}
      <motion.div
        className="orb"
        animate={{ scale: [1, 1.08, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          width: 'clamp(400px, 55vw, 800px)',
          height: 'clamp(400px, 55vw, 800px)',
          top: '-15%', left: '-15%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.12) 0%, transparent 70%)',
        }}
      />
      <motion.div
        className="orb"
        animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        style={{
          width: 'clamp(300px, 45vw, 650px)',
          height: 'clamp(300px, 45vw, 650px)',
          bottom: '-10%', right: '-10%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
        }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(34,211,238,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34,211,238,0.03) 1px, transparent 1px)`,
          backgroundSize: '64px 64px',
        }}
      />

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-10 flex flex-col items-center text-center">

        {/* Status badge */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-8 text-sm font-medium tracking-wide"
          style={{ color: 'var(--text)' }}
        >
          <span className="pulse-dot" />
          Available for Work
        </motion.div>

        {/* Name */}
        <h1
          className="font-black leading-none tracking-tight"
          style={{ fontSize: 'clamp(3.2rem, 9vw, 9.5rem)', overflow: 'hidden' }}
        >
          {NAME_WORDS.map((word, i) => (
            <span key={word} className="block overflow-hidden">
              <motion.span
                className="block"
                custom={i}
                initial="hidden"
                animate="visible"
                variants={wordVariants}
                style={{ color: i === 1 ? 'var(--accent)' : 'white' }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* Role */}
        <FadeIn delay={0.5} y={14}>
          <p
            className="mt-4 font-medium uppercase tracking-[0.3em]"
            style={{ fontSize: 'clamp(0.8rem, 1.6vw, 1.1rem)', color: 'var(--text-muted)' }}
          >
            Technical Lead &nbsp;·&nbsp; Mobile &amp; Full-Stack
          </p>
        </FadeIn>

        {/* Tagline */}
        <FadeIn delay={0.62} y={14}>
          <p
            className="mt-4 font-light leading-relaxed max-w-lg"
            style={{ fontSize: 'clamp(0.95rem, 1.6vw, 1.1rem)', color: 'var(--text-muted)' }}
          >
            10+ years building scalable mobile &amp; full-stack products.
            <br className="hidden md:block" /> Leading teams. Shipping fast.
          </p>
        </FadeIn>

        {/* CTAs */}
        <FadeIn delay={0.74} y={14}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <motion.a
              href="#projects"
              className="btn-cyan px-7 py-3 text-sm uppercase tracking-widest font-bold"
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            >
              View Projects
            </motion.a>
            <motion.a
              href="/Tech Lead UAE.pdf"
              target="_blank" rel="noreferrer"
              className="btn-ghost px-7 py-3 text-sm uppercase tracking-widest font-medium"
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            >
              Download CV
            </motion.a>
          </div>
        </FadeIn>

        {/* ZAM teaser */}
        <FadeIn delay={0.84} y={14}>
          <motion.button
            type="button"
            onClick={openZAM}
            className="mt-6 inline-flex items-center gap-3 rounded-2xl px-5 py-3 cursor-pointer"
            style={{
              background: 'rgba(34,211,238,0.05)',
              border: '1px solid rgba(34,211,238,0.2)',
              backdropFilter: 'blur(10px)',
            }}
            whileHover={{ scale: 1.03, borderColor: 'rgba(34,211,238,0.45)', background: 'rgba(34,211,238,0.09)' }}
            whileTap={{ scale: 0.97 }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(34,211,238,0.12)', border: '1px solid rgba(34,211,238,0.3)' }}
            >
              <Bot size={15} style={{ color: 'var(--accent)' }} />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold" style={{ color: 'var(--text)' }}>Meet ZAM</span>
                <Sparkles size={11} style={{ color: 'var(--accent)' }} />
              </div>
              <p className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                Maz's personal AI — ask anything
              </p>
            </div>
            <motion.span
              className="w-2 h-2 rounded-full ml-1 flex-shrink-0"
              style={{ background: '#22c55e' }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          </motion.button>
        </FadeIn>

        {/* Stats */}
        <FadeIn delay={0.86} y={14}>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                className="glass rounded-2xl px-5 py-3.5 flex flex-col items-center min-w-[90px]"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 + i * 0.1, duration: 0.4, ease: 'easeOut' }}
                whileHover={{ scale: 1.06 }}
              >
                <span
                  className="font-black leading-none"
                  style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.2rem)', color: 'var(--accent)' }}
                >
                  <AnimatedCounter to={s.to} suffix={s.suffix} duration={1.8} />
                </span>
                <span
                  className="mt-1 text-[10px] uppercase tracking-widest font-medium"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {s.label}
                </span>
              </motion.div>
            ))}
          </div>
        </FadeIn>
      </div>

      {/* Scroll caret */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.6 }}
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown size={24} style={{ color: 'var(--text-muted)' }} />
        </motion.div>
      </motion.div>
    </section>
  );
}
