import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FadeIn } from '../components/FadeIn';

const EXPERIENCES = [
  {
    role: 'Tech Lead',
    company: 'Fuze Holdings LLC',
    location: 'Dubai, UAE',
    period: 'Jun 2024 — Present',
    tech: 'React Native · Expo · GraphQL · TypeScript · AWS · Next.js',
    highlights: [
      'Lead mobile team of 10+ engineers, owning system architecture and best practices.',
      'Spearheaded white-label super apps for the fitness and golf industries with Expo Managed + AWS Microservices.',
    ],
  },
  {
    role: 'Freelance Mobile Engineer',
    company: 'ADS Securities',
    location: 'Remote (via Turing)',
    period: 'Feb 2023 — Jun 2024',
    tech: 'React Native · Expo · WebSockets · TypeScript · RXJS · Jest',
    highlights: [
      'Delivered a full Cash Equities MVP from scratch in under 3 months with 95% test coverage.',
      'Integrated REST & WebSocket APIs with effective caching; managed CI/CD via EAS with OTA updates.',
    ],
  },
  {
    role: 'Freelance Mobile Engineer',
    company: 'Corsica Ferries',
    location: 'France (Remote via Proxify)',
    period: 'Feb 2024 — Jun 2024',
    tech: 'React Native · Expo · TypeScript · RTK Query · Kotlin · Swift · SALTO SDK',
    highlights: [
      'Migrated legacy JS app to TypeScript; unblocked team with RTK Query integration.',
      'Built a native module bridge (Kotlin/Swift) for SALTO Bluetooth SDK, improving app performance by 60%.',
    ],
  },
  {
    role: 'Lead Software Engineer',
    company: 'Carbon Health Technologies',
    location: 'USA (Remote Contract)',
    period: 'May 2021 — Feb 2023',
    tech: 'React Native · Node.js · TypeScript · AWS Lambda · DynamoDB · SQLite · Kotlin',
    highlights: [
      'Enhanced Carbon Health patient & provider RPM apps; integrated IoT devices and rebranded Carbon RPM.',
      'Implemented CCM codes for Chronic Care Management, increasing revenue by 20%.',
    ],
  },
  {
    role: 'Senior Software Engineer',
    company: 'Vuedata Technologies',
    location: 'Chennai, India',
    period: 'Oct 2016 — May 2021',
    tech: 'React Native · Android · Node.js · MongoDB · MySQL · Python · Agora',
    highlights: [
      'Built Neou Fitness app (React Native) from Figma to production with video conferencing via Agora.',
      'Owned Tentkotta OTT Android platform — ExoPlayer migration, Paypal/Stripe, multi-platform rollout.',
    ],
  },
];

function TimelineList() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <div ref={ref} className="relative pl-8 md:pl-12">
      {/* Animated stem line */}
      <motion.div
        className="absolute left-0 top-0 bottom-0 w-px origin-top"
        initial={{ scaleY: 0 }}
        animate={isInView ? { scaleY: 1 } : { scaleY: 0 }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        style={{
          background:
            'linear-gradient(to bottom, transparent 0%, var(--accent) 15%, var(--accent) 85%, transparent 100%)',
          boxShadow: '0 0 8px rgba(34,211,238,0.35)',
        }}
      />

      <div className="flex flex-col gap-7 md:gap-9">
        {EXPERIENCES.map((exp, i) => (
          <FadeIn key={i} delay={0.3 + i * 0.12} y={28}>
            <div className="relative">
              {/* Animated dot */}
              <motion.div
                className="absolute -left-[2.15rem] md:-left-[2.85rem] top-2.5 w-3 h-3 rounded-full"
                initial={{ scale: 0, opacity: 0 }}
                animate={isInView ? { scale: 1, opacity: 1 } : {}}
                transition={{ delay: 0.5 + i * 0.12, duration: 0.4, ease: 'backOut' }}
                style={{
                  background: 'var(--accent)',
                  boxShadow: '0 0 0 4px rgba(34,211,238,0.18), 0 0 12px var(--accent)',
                }}
              />

              {/* Card */}
              <motion.div
                className="glass rounded-2xl p-6 md:p-8"
                whileHover={{
                  borderColor: 'rgba(34,211,238,0.45)',
                  boxShadow: '0 0 30px rgba(34,211,238,0.1)',
                  y: -2,
                }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-4">
                  <div>
                    <h3 className="font-bold text-lg md:text-xl" style={{ color: 'var(--text)' }}>
                      {exp.role}
                    </h3>
                    <p className="font-medium text-sm mt-0.5" style={{ color: 'var(--accent)' }}>
                      {exp.company}
                      <span className="ml-2 font-light" style={{ color: 'var(--text-muted)' }}>
                        · {exp.location}
                      </span>
                    </p>
                  </div>
                  <span
                    className="text-xs uppercase tracking-widest font-medium px-3 py-1 rounded-full flex-shrink-0 self-start"
                    style={{
                      background: 'rgba(34,211,238,0.07)',
                      border: '1px solid rgba(34,211,238,0.18)',
                      color: 'var(--accent)',
                    }}
                  >
                    {exp.period}
                  </span>
                </div>

                <ul className="flex flex-col gap-2 mb-4">
                  {exp.highlights.map((h, j) => (
                    <li key={j} className="flex items-start gap-2">
                      <span
                        className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ background: 'var(--accent)' }}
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

                <p
                  className="text-xs font-medium"
                  style={{ color: 'var(--text-muted)', opacity: 0.55 }}
                >
                  {exp.tech}
                </p>
              </motion.div>
            </div>
          </FadeIn>
        ))}
      </div>
    </div>
  );
}

export function ExperienceSection() {
  const { t } = useTranslation();
  return (
    <section
      id="experience"
      className="relative py-14 md:py-20 px-6 md:px-10 overflow-hidden"
    >
      <div
        className="orb"
        style={{
          width: '500px',
          height: '500px',
          bottom: '10%',
          left: '-8%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.07) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <FadeIn delay={0} y={30}>
          <h2
            className="cyan-underline font-black uppercase tracking-tight mb-10 md:mb-12"
            style={{ fontSize: 'clamp(2.5rem, 7vw, 6rem)', color: 'var(--text)' }}
          >
            {t('experience.heading')}
          </h2>
        </FadeIn>

        <TimelineList />
      </div>
    </section>
  );
}
