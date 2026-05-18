import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

type FadeVariant = 'fade' | 'wipe' | 'slide';

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
  as?: string;
  variant?: FadeVariant;
}

const wipeVariants = {
  hidden: { clipPath: 'inset(100% 0 0 0)', opacity: 1 },
  visible: { clipPath: 'inset(0% 0 0 0)', opacity: 1 },
};

export function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  className,
  as = 'div',
  variant = 'fade',
}: FadeInProps) {
  const MotionComponent = motion[as as keyof typeof motion] as typeof motion.div;

  if (variant === 'wipe') {
    return (
      <MotionComponent
        className={className}
        variants={wipeVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '40px', amount: 0 }}
        transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </MotionComponent>
    );
  }

  return (
    <MotionComponent
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
    >
      {children}
    </MotionComponent>
  );
}
