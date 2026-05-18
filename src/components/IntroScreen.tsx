import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MazLogo } from './MazLogo';

const SESSION_KEY = 'maz_intro_seen';

interface Props {
  onComplete?: () => void;
}

export function IntroScreen({ onComplete }: Props) {
  // Skip entirely if the user has already seen it this session
  const alreadySeen = typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESSION_KEY) === '1';

  const [visible, setVisible] = useState(!alreadySeen);

  useEffect(() => {
    if (alreadySeen) {
      onComplete?.();
      return;
    }

    // Respect prefers-reduced-motion — skip intro entirely
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sessionStorage.setItem(SESSION_KEY, '1');
      setVisible(false);
      onComplete?.();
      return;
    }

    document.body.style.overflow = 'hidden';

    // Reduced to 800ms visible + 400ms exit = 1200ms total blocking time
    const t = setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = '';
      sessionStorage.setItem(SESSION_KEY, '1');
      setTimeout(() => onComplete?.(), 400);
    }, 800);

    return () => {
      clearTimeout(t);
      document.body.style.overflow = '';
    };
  }, [alreadySeen, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[99999] flex items-center justify-center"
          style={{ background: 'var(--bg)' }}
          exit={{ clipPath: 'inset(100% 0 0 0)' }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
        >
          {/* Subtle grid texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-30"
            style={{
              backgroundImage: `linear-gradient(var(--border) 1px, transparent 1px),
                linear-gradient(90deg, var(--border) 1px, transparent 1px)`,
              backgroundSize: '64px 64px',
            }}
            aria-hidden="true"
          />

          <motion.div
            className="flex flex-col items-center gap-5"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
          >
            <MazLogo size={96} />

            <motion.p
              className="text-xs uppercase tracking-[0.5em] font-semibold"
              style={{ color: 'var(--text-muted)' }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.35 }}
            >
              Portfolio
            </motion.p>
          </motion.div>

          {/* Loading bar at bottom */}
          <div
            className="absolute bottom-0 left-0 right-0 h-px"
            style={{ background: 'var(--border)' }}
            aria-hidden="true"
          >
            <motion.div
              className="h-full origin-left"
              style={{ background: 'var(--accent)', boxShadow: '0 0 8px var(--accent)' }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
