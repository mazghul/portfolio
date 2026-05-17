import { Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { FadeIn } from '../components/FadeIn';

export function ContactSection() {
  return (
    <section
      id="contact"
      className="relative py-14 md:py-20 px-6 md:px-10 overflow-hidden"
    >
      {/* Orbs */}
      <div
        className="orb"
        style={{
          width: '600px',
          height: '600px',
          top: '-10%',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'radial-gradient(circle, rgba(34,211,238,0.1) 0%, transparent 65%)',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        <FadeIn delay={0} y={30}>
          <span
            className="inline-block text-xs uppercase tracking-[0.35em] font-semibold mb-4"
            style={{ color: 'var(--accent)' }}
          >
            Open to opportunities
          </span>
        </FadeIn>

        <FadeIn delay={0.1} y={40}>
          <h2
            className="font-black leading-none tracking-tight mb-6"
            style={{ fontSize: 'clamp(3rem, 9vw, 9rem)', color: 'var(--text)' }}
          >
            Let&apos;s build
            <br />
            <span style={{ color: 'var(--accent)' }}>something great.</span>
          </h2>
        </FadeIn>

        <FadeIn delay={0.2} y={20}>
          <p
            className="font-light leading-relaxed max-w-xl mx-auto mb-8"
            style={{ fontSize: 'clamp(1rem, 1.8vw, 1.2rem)', color: 'var(--text-muted)' }}
          >
            Whether you need a tech lead to scale your team, a mobile architect, or a senior
            engineer to ship your product — let&apos;s talk.
          </p>
        </FadeIn>

        {/* Primary CTA */}
        <FadeIn delay={0.3} y={20}>
          <motion.a
            href="mailto:mazghul@gmail.com"
            className="btn-cyan inline-flex items-center gap-3 px-10 py-4 text-base uppercase tracking-widest font-bold mb-10"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
          >
            <Mail size={18} />
            mazghul@gmail.com
            <motion.span
              animate={{ x: [0, 3, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowUpRight size={16} />
            </motion.span>
          </motion.a>
        </FadeIn>

        {/* Contact details */}
        <FadeIn delay={0.4} y={20}>
          <div
            className="glass rounded-3xl p-8 inline-flex flex-col sm:flex-row items-center gap-8 sm:gap-12 mx-auto"
          >
            <div className="flex items-center gap-3">
              <MapPin size={16} style={{ color: 'var(--accent)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                Abu Dhabi, UAE
              </span>
            </div>
            <div className="hidden sm:block w-px h-8" style={{ background: 'var(--border)' }} />
            <div className="flex items-center gap-3">
              <Phone size={16} style={{ color: 'var(--accent)' }} />
              <a
                href="tel:+971545722994"
                className="text-sm font-medium transition-colors duration-200"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = 'var(--accent)')}
                onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = 'var(--text-muted)')}
              >
                +971 54 57 22994
              </a>
            </div>
            <div className="hidden sm:block w-px h-8" style={{ background: 'var(--border)' }} />
            <div className="flex items-center gap-3">
              <Mail size={16} style={{ color: 'var(--accent)' }} />
              <a
                href="mailto:mazghul@gmail.com"
                className="text-sm font-medium transition-colors duration-200"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={(e) => ((e.target as HTMLAnchorElement).style.color = 'var(--accent)')}
                onMouseLeave={(e) => ((e.target as HTMLAnchorElement).style.color = 'var(--text-muted)')}
              >
                mazghul@gmail.com
              </a>
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Footer */}
      <div className="relative z-10 max-w-7xl mx-auto mt-10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <span
          className="font-black text-xl tracking-wider"
          style={{ color: 'var(--accent)' }}
        >
          MAZ
        </span>
        <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          © 2026 Mazhar Syed Asan · Technical Lead · Abu Dhabi, UAE
        </p>
      </div>
    </section>
  );
}
