import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot } from 'lucide-react';
import { openZAM } from '../lib/openZAM';

const NAV_LINKS = [
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: scrolled ? 'rgba(7,11,15,0.88)' : 'transparent',
        backdropFilter: scrolled ? 'blur(18px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(18px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(34,211,238,0.12)' : '1px solid transparent',
        transition: 'background 0.35s ease, border-color 0.35s ease, backdrop-filter 0.35s ease',
      }}
    >
      <nav className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
        {/* Logo */}
        <a
          href="#"
          className="font-black text-2xl tracking-wider"
          style={{ color: 'var(--accent)', fontFamily: 'Kanit, sans-serif' }}
        >
          MAZ
        </a>

        {/* Links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.label}
                href={link.href}
                className="relative text-sm uppercase tracking-widest font-medium transition-colors duration-200 py-1"
                style={{ color: isActive ? 'var(--accent)' : 'var(--text-muted)' }}
              >
                {link.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute -bottom-0.5 left-0 right-0 h-px"
                    style={{ background: 'var(--accent)', boxShadow: '0 0 6px var(--accent)' }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </a>
            );
          })}
        </div>

        {/* Right side CTAs */}
        <div className="flex items-center gap-2">
          {/* ZAM button — desktop */}
          <motion.button
            type="button"
            onClick={openZAM}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold cursor-pointer"
            style={{
              background: 'rgba(34,211,238,0.08)',
              border: '1px solid rgba(34,211,238,0.3)',
              color: 'var(--accent)',
              transition: 'all 0.2s ease',
            }}
            whileHover={{ scale: 1.05, background: 'rgba(34,211,238,0.14)' }}
            whileTap={{ scale: 0.96 }}
          >
            <Bot size={14} />
            <span>Ask ZAM</span>
            {/* Animated dot */}
            <motion.span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: '#22c55e' }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          </motion.button>

          {/* Hire Me — desktop */}
          <motion.a
            href="#contact"
            className="btn-cyan hidden md:inline-flex items-center px-5 py-2 text-sm uppercase tracking-widest font-bold"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
          >
            Hire Me
          </motion.a>

          {/* Mobile: ZAM icon + Hire Me */}
          <button
            type="button"
            onClick={openZAM}
            className="md:hidden w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.3)', color: 'var(--accent)' }}
            aria-label="Ask ZAM"
          >
            <Bot size={16} />
          </button>
          <a
            href="#contact"
            className="md:hidden btn-cyan px-4 py-2 text-xs uppercase tracking-widest font-bold"
          >
            Hire Me
          </a>
        </div>
      </nav>
    </motion.header>
  );
}
