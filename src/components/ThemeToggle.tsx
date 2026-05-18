import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette } from 'lucide-react';
import { THEMES, useTheme } from '../lib/themes';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);

  const active = THEMES.find(t => t.id === theme)!;

  return (
    <div className="relative">
      {/* Trigger button */}
      <motion.button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium"
        style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          color: 'var(--text-muted)',
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        aria-label="Switch colour theme"
      >
        <Palette size={13} style={{ color: active.color }} />
        {/* Active colour dot */}
        <span
          className="w-2.5 h-2.5 rounded-full hidden sm:block"
          style={{ background: active.color, boxShadow: `0 0 6px ${active.color}88` }}
        />
      </motion.button>

      {/* Popover palette */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop to close */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />

            <motion.div
              className="absolute right-0 top-10 z-50 flex items-center gap-2 px-3 py-2.5 rounded-2xl"
              style={{
                background: 'rgba(7,11,15,0.92)',
                border: '1px solid var(--border)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
              }}
              initial={{ opacity: 0, scale: 0.88, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: -6 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {THEMES.map(t => (
                <motion.button
                  key={t.id}
                  type="button"
                  onClick={() => { setTheme(t.id); setOpen(false); }}
                  className="relative w-6 h-6 rounded-full flex-shrink-0 cursor-pointer"
                  style={{ background: t.color }}
                  whileHover={{ scale: 1.25 }}
                  whileTap={{ scale: 0.9 }}
                  title={t.label}
                  aria-label={`Switch to ${t.label} theme`}
                >
                  {/* Active ring */}
                  {t.id === theme && (
                    <motion.span
                      layoutId="theme-ring"
                      className="absolute inset-0 rounded-full"
                      style={{
                        border: `2px solid ${t.color}`,
                        boxShadow: `0 0 8px ${t.color}`,
                        scale: 1.45,
                      }}
                    />
                  )}
                </motion.button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
