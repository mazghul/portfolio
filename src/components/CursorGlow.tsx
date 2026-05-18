import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SECTION_LABELS: Record<string, string> = {
  about:      'ABOUT',
  experience: 'WORK',
  services:   'SKILLS',
  projects:   'PROJECTS',
  contact:    'SAY HI',
};

export function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: -200, y: -200 });
  const glowPos = useRef({ x: -200, y: -200 });
  const rafRef = useRef<number>(0);
  const [isPointerDevice, setIsPointerDevice] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    setIsPointerDevice(window.matchMedia('(pointer: fine)').matches);
  }, []);

  // Track active section via IntersectionObserver
  useEffect(() => {
    if (!isPointerDevice) return;
    const ids = Object.keys(SECTION_LABELS);
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [isPointerDevice]);

  useEffect(() => {
    if (!isPointerDevice) return;

    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMove);

    const animate = () => {
      // Dot snaps immediately
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${pos.current.x - 4}px, ${pos.current.y - 4}px)`;
      }
      // Label follows dot with tiny offset
      if (labelRef.current) {
        labelRef.current.style.transform = `translate(${pos.current.x + 14}px, ${pos.current.y - 10}px)`;
      }
      // Glow lags with lerp
      glowPos.current.x += (pos.current.x - glowPos.current.x) * 0.08;
      glowPos.current.y += (pos.current.y - glowPos.current.y) * 0.08;
      if (glowRef.current) {
        glowRef.current.style.transform = `translate(${glowPos.current.x - 200}px, ${glowPos.current.y - 200}px)`;
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, [isPointerDevice]);

  if (!isPointerDevice) return null;

  const label = activeSection ? SECTION_LABELS[activeSection] : null;

  return (
    <>
      {/* Large lag-glow */}
      <div
        ref={glowRef}
        className="pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
        style={{
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.06) 0%, transparent 70%)',
        }}
      />
      {/* Sharp dot */}
      <div
        ref={dotRef}
        className="pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: 'rgba(34,211,238,0.7)',
          boxShadow: '0 0 8px rgba(34,211,238,0.6)',
          mixBlendMode: 'screen',
        }}
      />
      {/* Section label */}
      <div
        ref={labelRef}
        className="pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
        style={{ willChange: 'transform' }}
      >
        <AnimatePresence mode="wait">
          {label && (
            <motion.span
              key={label}
              className="block text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(34,211,238,0.12)',
                border: '1px solid rgba(34,211,238,0.3)',
                color: 'var(--accent)',
                backdropFilter: 'blur(6px)',
                whiteSpace: 'nowrap',
              }}
              initial={{ opacity: 0, scale: 0.8, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -4 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
