import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

interface AnimatedCounterProps {
  to: number;
  suffix?: string;
  duration?: number;
  className?: string;
}

// Skip the count-up for visitors who prefer reduced motion and for automated
// browsers (crawlers, link previews, AI tools), so they read the real number.
function shouldAnimate(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.webdriver) return false;
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function AnimatedCounter({ to, suffix = '', duration = 1.6, className }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  // Start from the real value so the first render (and any environment that
  // does not animate) shows the correct number instead of "0".
  const [count, setCount] = useState(to);
  const animate = useRef(false);

  // Before the first paint, reset to 0 only when we are going to animate.
  useLayoutEffect(() => {
    animate.current = shouldAnimate();
    if (animate.current) setCount(0);
  }, []);

  useEffect(() => {
    if (!isInView || !animate.current) return;
    const startTime = performance.now();
    const total = duration * 1000;
    let raf = 0;

    const step = (now: number) => {
      const progress = Math.min((now - startTime) / total, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * to));
      if (progress < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isInView, to, duration]);

  return (
    <span ref={ref} className={className}>
      {count}{suffix}
    </span>
  );
}
