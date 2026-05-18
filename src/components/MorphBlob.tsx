import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const BLOBS = [
  'M 200 50 C 300 20 380 100 370 200 C 360 300 280 380 180 370 C 80 360 20 280 30 180 C 40 80 100 80 200 50 Z',
  'M 210 40 C 320 30 390 120 370 210 C 350 300 260 380 160 360 C 60 340 10 250 30 160 C 50 70 100 50 210 40 Z',
  'M 190 60 C 310 30 400 130 380 220 C 360 310 270 390 160 380 C 50 370 10 270 30 170 C 50 70 90 90 190 60 Z',
  'M 220 50 C 330 40 390 130 360 220 C 330 310 240 400 140 380 C 40 360 0 270 20 170 C 40 70 110 60 220 50 Z',
  'M 200 45 C 315 25 395 115 375 215 C 355 315 260 385 155 372 C 50 358 5 265 25 165 C 45 65 85 65 200 45 Z',
];

interface Props {
  className?: string;
  style?: React.CSSProperties;
  color?: string;
}

export function MorphBlob({ className, style, color = 'var(--accent-glow)' }: Props) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    // feGaussianBlur with large stdDeviation is expensive on mobile/low-end
    setEnabled(!prefersReduced && !isCoarse);
  }, []);

  // On mobile / reduced-motion: render a static blurred circle (same visual feel, no animation cost)
  if (!enabled) {
    return (
      <div
        className={className}
        style={{
          borderRadius: '50%',
          background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
          filter: 'blur(60px)',
          ...style,
        }}
      />
    );
  }

  return (
    <motion.svg
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ overflow: 'visible', willChange: 'contents', ...style }}
      aria-hidden="true"
    >
      <defs>
        <filter id="blob-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="36" />
        </filter>
      </defs>
      <motion.path
        fill={color}
        filter="url(#blob-blur)"
        animate={{ d: BLOBS }}
        transition={{
          duration: 14,
          repeat: Infinity,
          repeatType: 'mirror',
          ease: 'easeInOut',
          times: [0, 0.25, 0.5, 0.75, 1],
        }}
      />
    </motion.svg>
  );
}
