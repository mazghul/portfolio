import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

// To add a language: add a JSON file in src/i18n/locales/, import + register it
// in src/i18n/index.ts, then add an entry here.
const LANGUAGES = [
  { code: 'en', label: 'English',    flag: '🇬🇧' },
  { code: 'ar', label: 'العربية',    flag: '🇦🇪', rtl: true },
  { code: 'de', label: 'Deutsch',    flag: '🇩🇪' },
  { code: 'fr', label: 'Français',   flag: '🇫🇷' },
  { code: 'ta', label: 'தமிழ்',      flag: '🇮🇳' },
];

export function LangSwitcher() {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = LANGUAGES.find((l) => l.code === i18n.language) ?? LANGUAGES[0];

  const change = (code: string, rtl?: boolean) => {
    i18n.changeLanguage(code);
    document.documentElement.dir  = rtl ? 'rtl' : 'ltr';
    document.documentElement.lang = code;
    setOpen(false);
  };

  const onEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const onLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <div
      className="relative"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      {/* Trigger */}
      <button
        type="button"
        aria-label={`Change language — current: ${current.label}`}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150"
        style={{
          background: open ? 'var(--accent-glow)' : 'transparent',
          border: open ? '1px solid var(--border-bright)' : '1px solid transparent',
          color: open ? 'var(--accent)' : 'var(--text-muted)',
          cursor: 'pointer',
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <Globe size={13} />
        <span>{current.flag}</span>
        <span>{current.code.toUpperCase()}</span>
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute top-full mt-1 right-0 rounded-xl overflow-hidden z-[300] min-w-[148px]"
          style={{
            background: '#0D1117',
            border: '1px solid var(--border)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.5), 0 0 0 1px var(--border)',
          }}
          role="listbox"
        >
          {LANGUAGES.map((lang) => {
            const isActive = i18n.language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => change(lang.code, lang.rtl)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-left transition-colors duration-100"
                style={{
                  background: isActive ? 'var(--accent-glow)' : 'transparent',
                  color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontWeight: isActive ? 600 : 400,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                }}
              >
                <span className="text-base leading-none">{lang.flag}</span>
                <span>{lang.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: 'var(--accent)' }} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
