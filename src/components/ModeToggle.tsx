import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useMode } from '../lib/themes';

export function ModeToggle() {
  const { mode, toggleMode } = useMode();
  const isDark = mode === 'dark';

  return (
    <motion.button
      type="button"
      onClick={toggleMode}
      className="relative w-8 h-8 rounded-full flex items-center justify-center overflow-hidden"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        color: 'var(--text-muted)',
      }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.92 }}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="moon"
            initial={{ rotate: -30, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 30, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center"
          >
            <Moon size={14} />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={{ rotate: 30, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: -30, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center"
            style={{ color: 'var(--accent)' }}
          >
            <Sun size={14} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
