import {
  Smartphone,
  Server,
  Users,
  Layers,
  GitBranch,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FadeIn } from '../components/FadeIn';

const SERVICE_ICONS: LucideIcon[] = [Smartphone, Server, Users, Layers, GitBranch];

export function ServicesSection() {
  const { t } = useTranslation();
  const items = t('services.items', { returnObjects: true }) as { name: string; description: string }[];

  return (
    <section
      id="services"
      className="relative py-14 md:py-20 px-6 md:px-10 overflow-hidden"
    >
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
        <FadeIn delay={0} y={30}>
          <h2
            className="cyan-underline font-black uppercase tracking-tight mb-10 md:mb-12"
            style={{ fontSize: 'clamp(2.5rem, 7vw, 6rem)', color: 'var(--text)' }}
          >
            {t('services.heading')}
          </h2>
        </FadeIn>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((service, i) => {
            const Icon = SERVICE_ICONS[i];
            return (
              <FadeIn key={service.name} delay={i * 0.1} y={30}>
                <motion.div
                  className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-4 cursor-default h-full"
                  whileHover={{
                    borderColor: 'var(--border-bright)',
                    boxShadow: '0 0 36px var(--accent-glow)',
                    y: -4,
                  }}
                  transition={{ duration: 0.22 }}
                >
                  <motion.div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{
                      background: 'var(--accent-glow)',
                      border: '1px solid var(--border)',
                    }}
                    whileHover={{ scale: 1.12, background: 'var(--accent-glow-strong)' }}
                    transition={{ duration: 0.2 }}
                  >
                    <Icon size={22} style={{ color: 'var(--accent)' }} />
                  </motion.div>

                  <div>
                    <h3
                      className="font-bold text-lg mb-2"
                      style={{ color: 'var(--text)' }}
                    >
                      {service.name}
                    </h3>
                    <p
                      className="font-light leading-relaxed text-sm"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {service.description}
                    </p>
                  </div>
                </motion.div>
              </FadeIn>
            );
          })}

          {/* CTA card */}
          <FadeIn delay={0.5} y={30}>
            <a
              href="#contact"
              className="glass rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center gap-4 cursor-pointer group min-h-[180px]"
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
