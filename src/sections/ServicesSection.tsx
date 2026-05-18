import { useState } from 'react';
import {
  Smartphone,
  Server,
  Users,
  Layers,
  GitBranch,
  Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FadeIn } from '../components/FadeIn';

const SERVICE_ICONS: LucideIcon[] = [Smartphone, Server, Users, Layers, GitBranch, Sparkles];

interface SpotlightPos { x: number; y: number }

export function ServicesSection() {
  const { t } = useTranslation();
  const items = t('services.items', { returnObjects: true }) as { name: string; description: string }[];
  const [spotlight, setSpotlight] = useState<SpotlightPos>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  // Track which card is flipped (for touch devices)
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const toggleFlip = (i: number) => {
    setFlippedIdx((prev) => (prev === i ? null : i));
  };

  return (
    <section
      id="services"
      className="spotlight-section relative py-14 md:py-20 px-6 md:px-10 overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Spotlight overlay — desktop only, pointer devices */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(600px circle at ${spotlight.x}px ${spotlight.y}px, rgba(var(--accent-rgb), 0.05) 0%, transparent 60%)`,
          zIndex: 0,
        }}
      />

      <div
        className="orb"
        style={{
          width: '500px',
          height: '500px',
          top: '0%',
          right: '-5%',
          background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <FadeIn delay={0} y={30} variant="wipe">
          <h2
            className="section-heading cyan-underline font-black uppercase tracking-tight mb-10 md:mb-12"
            style={{ fontSize: 'clamp(2.5rem, 7vw, 6rem)' }}
          >
            {t('services.heading')}
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((service, i) => {
            const Icon = SERVICE_ICONS[i];
            const isFlipped = flippedIdx === i;
            return (
              <FadeIn key={service.name} delay={i * 0.1} y={30}>
                {/*
                  Desktop: CSS hover flips the card (.flip-card:hover .flip-card-inner)
                  Touch: clicking toggles the `is-flipped` class via state
                */}
                <div
                  className={`flip-card rounded-3xl${isFlipped ? ' is-flipped' : ''}`}
                  style={{ minHeight: '220px' }}
                  onClick={() => toggleFlip(i)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && toggleFlip(i)}
                  aria-pressed={isFlipped}
                >
                  <div className="flip-card-inner rounded-3xl" style={{ minHeight: '220px' }}>
                    {/* Front face */}
                    <div className="flip-card-face glass rounded-3xl p-6 md:p-8 flex flex-col gap-4">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: 'var(--accent-glow)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <Icon size={22} style={{ color: 'var(--accent)' }} />
                      </div>

                      <div className="flex-1">
                        <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--text)' }}>
                          {service.name}
                        </h3>
                        <p
                          className="font-light leading-relaxed text-sm line-clamp-3"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {service.description}
                        </p>
                      </div>

                      {/* Hint — shown on touch as "Tap", on pointer as "Hover" via CSS */}
                      <p
                        className="flip-hint text-[10px] uppercase tracking-widest font-medium mt-auto"
                        style={{ color: 'var(--accent)', opacity: 0.6 }}
                      >
                        <span className="hover-hint">Hover to explore →</span>
                        <span className="touch-hint">Tap to explore →</span>
                      </p>
                    </div>

                    {/* Back face */}
                    <div
                      className="flip-card-face flip-card-back glass rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center gap-5 text-center"
                      style={{ background: 'var(--accent-glow)', borderColor: 'var(--border-bright)' }}
                    >
                      <div
                        className="w-14 h-14 rounded-full flex items-center justify-center"
                        style={{
                          background: 'var(--accent-glow-strong)',
                          border: '1px solid var(--border-bright)',
                        }}
                      >
                        <Icon size={26} style={{ color: 'var(--accent)' }} />
                      </div>
                      <p className="font-light leading-relaxed text-sm" style={{ color: 'var(--text)' }}>
                        {service.description}
                      </p>
                      <a
                        href="#contact"
                        className="btn-cyan px-5 py-2 text-xs uppercase tracking-widest font-bold"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {t('services.getInTouch')}
                      </a>
                    </div>
                  </div>
                </div>
              </FadeIn>
            );
          })}

          {/* CTA card */}
          <FadeIn delay={0.5} y={30}>
            <a
              href="#contact"
              className="glass rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center gap-4 cursor-pointer group min-h-[220px]"
              style={{
                border: '1px dashed var(--border-bright)',
                background: 'var(--accent-glow)',
                textDecoration: 'none',
              }}
            >
              <span
                className="font-bold text-lg text-center leading-snug"
                style={{ color: 'var(--text-muted)' }}
              >
                {t('services.cta')}
              </span>
              <span className="btn-cyan px-6 py-2 text-sm uppercase tracking-widest font-bold">
                {t('services.getInTouch')}
              </span>
            </a>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
