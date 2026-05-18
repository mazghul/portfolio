import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Project } from '../data/projects';
import { CATEGORY_COLOR } from '../data/projects';

interface Props {
  project: Project | null;
  onClose: () => void;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function ProjectModal({ project, onClose }: Props) {
  const { t } = useTranslation();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;

    previousFocusRef.current = document.activeElement as HTMLElement;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';

    // Move focus into modal after animation frame
    requestAnimationFrame(() => {
      panelRef.current?.focus();
    });

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previousFocusRef.current?.focus();
    };
  }, [project, onClose]);

  const titleId = 'modal-title';

  return (
    <AnimatePresence>
      {project && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[100] cursor-pointer"
            style={{ background: 'rgba(7,11,15,0.85)', backdropFilter: 'blur(10px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Dialog container */}
          <div
            className="fixed inset-0 z-[101] flex items-center justify-center p-4 md:p-8 pointer-events-none"
            role="presentation"
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto pointer-events-auto rounded-3xl outline-none"
              style={{
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                boxShadow: '0 0 80px var(--accent-glow), 0 32px 64px rgba(0,0,0,0.6)',
              }}
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div
                className="sticky top-0 z-10 flex items-start justify-between p-6 md:p-8 pb-0"
                style={{ background: 'var(--bg)' }}
              >
                <div className="flex-1 pr-4">
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {project.categories.map((cat) => (
                      <span
                        key={cat}
                        className="text-[10px] uppercase tracking-widest font-semibold px-2.5 py-0.5 rounded-full"
                        style={{
                          background: `${CATEGORY_COLOR[cat]}12`,
                          border: `1px solid ${CATEGORY_COLOR[cat]}40`,
                          color: CATEGORY_COLOR[cat],
                        }}
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                  <span
                    className="text-xs uppercase tracking-widest font-medium"
                    style={{ color: 'var(--text-muted)', opacity: 0.7 }}
                  >
                    {project.role}
                  </span>
                  <h2
                    id={titleId}
                    className="font-black mt-1 leading-tight"
                    style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', color: 'var(--text)' }}
                  >
                    {project.name}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close modal"
                  className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 mt-1"
                  style={{
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                    background: 'transparent',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent)';
                    (e.currentTarget as HTMLButtonElement).style.color = 'var(--accent)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
                    (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)';
                  }}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 md:p-8 pt-5 flex flex-col gap-7">
                {/* Description */}
                <p
                  className="font-light leading-relaxed"
                  style={{ fontSize: '1rem', color: 'var(--text-muted)' }}
                >
                  {project.description}
                </p>

                {/* Highlights */}
                {project.highlights && project.highlights.length > 0 && (
                  <div>
                    <h4
                      className="text-xs uppercase tracking-widest font-semibold mb-3"
                      style={{ color: 'var(--accent)' }}
                    >
                      {t('modal.keyContributions')}
                    </h4>
                    <ul className="flex flex-col gap-2">
                      {project.highlights.map((h, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span
                            className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ background: 'var(--accent)' }}
                            aria-hidden="true"
                          />
                          <span
                            className="text-sm font-light leading-relaxed"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {h}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Apps built (Fuze etc.) */}
                {project.apps && project.apps.length > 0 && (
                  <div>
                    <h4
                      className="text-xs uppercase tracking-widest font-semibold mb-3"
                      style={{ color: 'var(--accent)' }}
                    >
                      {t('modal.appsDelivered')}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {project.apps.map((app) => (
                        app.url ? (
                          <a
                            key={app.name}
                            href={app.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
                            style={{
                              background: 'var(--accent-glow)',
                              border: '1px solid var(--border)',
                              color: 'var(--text)',
                              textDecoration: 'none',
                            }}
                            onMouseEnter={(e) => {
                              (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border-bright)';
                              (e.currentTarget as HTMLAnchorElement).style.color = 'var(--accent)';
                            }}
                            onMouseLeave={(e) => {
                              (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border)';
                              (e.currentTarget as HTMLAnchorElement).style.color = 'var(--text)';
                            }}
                          >
                            {app.name}
                            <ExternalLink size={12} aria-hidden="true" />
                          </a>
                        ) : (
                          <span
                            key={app.name}
                            className="px-4 py-2 rounded-full text-sm font-medium"
                            style={{
                              background: 'var(--surface)',
                              border: '1px solid var(--border)',
                              color: 'var(--text-muted)',
                            }}
                          >
                            {app.name}
                          </span>
                        )
                      ))}
                    </div>
                  </div>
                )}

                {/* Tech stack */}
                <div>
                  <h4
                    className="text-xs uppercase tracking-widest font-semibold mb-3"
                    style={{ color: 'var(--accent)' }}
                  >
                      {t('modal.techStack')}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {project.tech.split(' · ').map((t) => (
                      <span
                        key={t}
                        className="px-3 py-1 rounded-full text-xs font-medium"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Live link */}
                {project.link && project.link !== '#' && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-cyan inline-flex items-center gap-2 self-start px-6 py-3 text-sm uppercase tracking-widest font-bold"
                    style={{ textDecoration: 'none' }}
                  >
                    {t('modal.visitProject')}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
