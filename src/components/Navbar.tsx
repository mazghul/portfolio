import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Bot, X, Menu, Globe } from 'lucide-react';
import { MazLogo } from './MazLogo';
import { useTranslation } from 'react-i18next';
import { openZAM } from '../lib/openZAM';
import { LangSwitcher } from './LangSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { ModeToggle } from './ModeToggle';
import { Magnet } from './Magnet';

const NAV_IDS = ['about', 'experience', 'projects', 'contact'] as const;

const LANGUAGES = [
  { code: 'en', label: 'English',  flag: '🇬🇧' },
  { code: 'ar', label: 'العربية',  flag: '🇦🇪', rtl: true },
  { code: 'de', label: 'Deutsch',  flag: '🇩🇪' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'ta', label: 'தமிழ்',    flag: '🇮🇳' },
];

const drawerVariants = {
  hidden: { x: '100%', opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { type: 'spring' as const, stiffness: 300, damping: 32 },
  },
  exit: {
    x: '100%',
    opacity: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  },
};

const itemVariants = {
  hidden: { x: 24, opacity: 0 },
  visible: (i: number) => ({
    x: 0,
    opacity: 1,
    transition: { delay: 0.06 + i * 0.07, duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export function Navbar() {
  const { t, i18n } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  const navLinks = NAV_IDS.map((id) => ({
    id,
    label: t(`nav.${id}`),
    href: `#${id}`,
  }));

  const changeLang = (code: string, rtl?: boolean) => {
    i18n.changeLanguage(code);
    document.documentElement.dir  = rtl ? 'rtl' : 'ltr';
    document.documentElement.lang = code;
    setDrawerOpen(false);
  };

  // Lock body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_IDS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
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

  // Close drawer on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrawerOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <motion.header
        className="fixed top-0 left-0 right-0 z-50"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{
          background: scrolled ? 'var(--bg-glass)' : 'transparent',
          backdropFilter: scrolled ? 'blur(18px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(18px)' : 'none',
          borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
          transition: 'background 0.35s ease, border-color 0.35s ease, backdrop-filter 0.35s ease',
        }}
      >
        {/* Scroll progress bar */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-px origin-left"
          style={{
            scaleX,
            background: 'var(--accent)',
            boxShadow: '0 0 8px var(--accent)',
            opacity: scrolled ? 1 : 0,
          }}
        />

        <nav className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between">
          {/* Logo */}
          <a href="#" aria-label="MAZ — back to top">
            <MazLogo size={34} />
          </a>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = activeId === link.id;
              return (
                <Magnet key={link.id} strength={2.5} padding={60}>
                  <a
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
                </Magnet>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <ModeToggle />
            <ThemeToggle />

            {/* Language switcher — desktop only */}
            <div className="hidden md:flex">
              <LangSwitcher />
            </div>

            {/* ZAM + Hire Me — desktop only */}
            <motion.button
              type="button"
              onClick={openZAM}
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold cursor-pointer"
              style={{
                background: 'var(--accent-glow)',
                border: '1px solid var(--border)',
                color: 'var(--accent)',
              }}
              whileHover={{ scale: 1.05, background: 'var(--accent-glow-strong)' }}
              whileTap={{ scale: 0.96 }}
            >
              <Bot size={14} />
              <span>{t('nav.askZam')}</span>
              <motion.span
                className="w-1.5 h-1.5 rounded-full"
                style={{ background: '#22c55e' }}
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              />
            </motion.button>

            <motion.a
              href="#contact"
              className="btn-cyan hidden md:inline-flex items-center px-5 py-2 text-sm uppercase tracking-widest font-bold"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              {t('nav.hireMe')}
            </motion.a>

            {/* Hamburger — mobile only */}
            <motion.button
              type="button"
              className="md:hidden relative w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: drawerOpen ? 'var(--accent-glow)' : 'transparent',
                border: `1px solid ${drawerOpen ? 'var(--border-bright)' : 'var(--border)'}`,
                color: drawerOpen ? 'var(--accent)' : 'var(--text-muted)',
                transition: 'all 0.2s ease',
              }}
              onClick={() => setDrawerOpen((o) => !o)}
              whileTap={{ scale: 0.92 }}
              aria-label="Toggle menu"
              aria-expanded={drawerOpen}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={drawerOpen ? 'close' : 'open'}
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  style={{ display: 'flex' }}
                >
                  {drawerOpen ? <X size={18} /> : <Menu size={18} />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
        </nav>
      </motion.header>

      {/* ── Mobile drawer ─────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-[48] md:hidden"
              style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setDrawerOpen(false)}
            />

            {/* Drawer panel */}
            <motion.div
              className="fixed top-0 right-0 bottom-0 z-[49] md:hidden flex flex-col"
              style={{
                width: 'min(85vw, 320px)',
                background: 'var(--bg-glass)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                borderLeft: '1px solid var(--border)',
              }}
              variants={drawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {/* Drawer header */}
              <div
                className="flex items-center justify-between px-6 h-16 flex-shrink-0"
                style={{ borderBottom: '1px solid var(--border)' }}
              >
                <a href="#" onClick={() => setDrawerOpen(false)} aria-label="MAZ — home">
                  <MazLogo size={28} />
                </a>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
                  aria-label="Close menu"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-8">

                {/* Nav links */}
                <nav className="flex flex-col gap-1">
                  {navLinks.map((link, i) => {
                    const isActive = activeId === link.id;
                    return (
                      <motion.a
                        key={link.id}
                        href={link.href}
                        custom={i}
                        variants={itemVariants}
                        initial="hidden"
                        animate="visible"
                        onClick={() => setDrawerOpen(false)}
                        className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm uppercase tracking-widest font-semibold transition-colors duration-150"
                        style={{
                          background: isActive ? 'var(--accent-glow)' : 'transparent',
                          color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                          border: `1px solid ${isActive ? 'var(--border-bright)' : 'transparent'}`,
                          textDecoration: 'none',
                        }}
                      >
                        {isActive && (
                          <span
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ background: 'var(--accent)' }}
                          />
                        )}
                        {link.label}
                      </motion.a>
                    );
                  })}
                </nav>

                {/* Divider */}
                <div style={{ height: '1px', background: 'var(--border)' }} />

                {/* Language picker */}
                <motion.div
                  custom={navLinks.length}
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Globe size={13} style={{ color: 'var(--accent)' }} />
                    <span
                      className="text-[10px] uppercase tracking-widest font-semibold"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Language
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    {LANGUAGES.map((lang) => {
                      const isActive = i18n.language === lang.code;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => changeLang(lang.code, lang.rtl)}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-left w-full transition-colors duration-150"
                          style={{
                            background: isActive ? 'var(--accent-glow)' : 'var(--surface)',
                            border: `1px solid ${isActive ? 'var(--border-bright)' : 'var(--border)'}`,
                            color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                            fontWeight: isActive ? 600 : 400,
                            cursor: 'pointer',
                          }}
                        >
                          <span className="text-lg leading-none">{lang.flag}</span>
                          <span className="flex-1">{lang.label}</span>
                          {isActive && (
                            <span
                              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                              style={{ background: 'var(--accent)' }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </div>

              {/* Drawer footer — ZAM + Hire Me */}
              <div
                className="flex-shrink-0 px-6 py-5 flex flex-col gap-3"
                style={{ borderTop: '1px solid var(--border)' }}
              >
                <motion.button
                  type="button"
                  onClick={() => { openZAM(); setDrawerOpen(false); }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full text-sm font-semibold cursor-pointer"
                  style={{
                    background: 'var(--accent-glow)',
                    border: '1px solid var(--border)',
                    color: 'var(--accent)',
                  }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Bot size={15} />
                  <span>{t('nav.askZam')}</span>
                  <span className="w-1.5 h-1.5 rounded-full ml-1" style={{ background: '#22c55e' }} />
                </motion.button>

                <a
                  href="#contact"
                  className="btn-cyan w-full flex items-center justify-center px-4 py-3 text-sm uppercase tracking-widest font-bold"
                  onClick={() => setDrawerOpen(false)}
                  style={{ textDecoration: 'none', textAlign: 'center' }}
                >
                  {t('nav.hireMe')}
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
