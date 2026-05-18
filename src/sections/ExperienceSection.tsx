import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FadeIn } from '../components/FadeIn';

const EXPERIENCES = [
  {
    role: 'Head of Engineering',
    company: 'Fuze Holdings LLC',
    location: 'Dubai, UAE',
    period: 'Jun 2024 — Present',
    badge: 'Promoted · Apr 2025',
    tech: 'React Native · Expo · GraphQL · TypeScript · AWS · Next.js · Adapty · Customer.io',
    highlights: [
      'Joined as Senior Mobile Engineer → Technical Lead (Nov 2024) → Head of Engineering (Apr 2025) — promoted twice in under a year.',
      'Own the full engineering function: hiring pipeline, technical roadmap, architecture decisions, sprint cadence, and App Store strategy across 6 live products.',
      'Built and scaled the engineering team from scratch — defined leveling rubrics, led 20+ interviews, and grew the team to 10+ engineers across mobile, backend, and AI.',
      'Architected a white-label platform powering 6 fitness and wellness apps from a single Expo + AWS Microservices codebase — reducing per-app launch cost by ~70%.',
      'Integrated AI personalization engine (Groq/Python) in Moon Mind — "Ritual of the Moment" drives real-time practice recommendations based on emotional state.',
      'Established engineering culture: RFC process, code review standards, OTA release cadence, and cross-team documentation practices.',
    ],
  },
  {
    role: 'Lead Mobile Engineer',
    company: 'ADS Securities',
    location: 'Remote (via Turing)',
    period: 'Feb 2023 — Jun 2024',
    tech: 'React Native · Expo · WebSockets · TypeScript · RXJS · Jest · Cognito · EAS',
    highlights: [
      'Delivered a full Cash Equities MVP from scratch in under 3 months with 95% test coverage.',
      'Integrated REST & WebSocket APIs with effective caching; managed CI/CD via EAS with OTA updates.',
    ],
  },
  {
    role: 'Mobile Engineer',
    company: 'Corsica Ferries',
    location: 'France (Remote via Proxify)',
    period: 'Feb 2024 — Jun 2024',
    tech: 'React Native · Expo · TypeScript · RTK Query · Kotlin · Swift · SALTO SDK',
    highlights: [
      'Migrated legacy JS app to TypeScript; unblocked a stalled team with RTK Query integration.',
      'Built a native module bridge (Kotlin/Swift) for SALTO Bluetooth SDK for keyless cabin access — 60% perf gain.',
    ],
  },
  {
    role: 'Lead Mobile Engineer',
    company: 'Carde.io',
    location: 'Abu Dhabi, UAE',
    period: 'May 2023 — Nov 2023',
    tech: 'React Native · Expo · TypeScript · GraphQL · Node.js · Stripe · Cognito · EAS · Jest',
    highlights: [
      'Architected a white-label TCG event management app — score creation, management, and reporting across multiple branded clients from a single codebase.',
      'Drove CI/CD with Expo EAS; coordinated with UX, product, and QA from POC to App Store launch.',
    ],
  },
  {
    role: 'Software Engineer II',
    company: 'Carbon Health Technologies',
    location: 'USA (Remote Contract)',
    period: 'May 2021 — Feb 2023',
    badge: 'via Alertive acquisition',
    tech: 'React Native · Node.js · TypeScript · AWS Lambda · DynamoDB · SQLite · Kotlin · Android · Detox · Jest',
    highlights: [
      'Joined via Alertive Healthcare (IoT health devices, Node.js APIs, Android app) — acquired by Carbon Health Sep 2021.',
      'Enhanced patient & provider RPM apps post-acquisition; owned billing module end-to-end.',
      'Implemented CCM codes for Chronic Care Management, increasing revenue by 20%.',
    ],
  },
  {
    role: 'Mobile Consultant · Part-time',
    company: 'Ventrk',
    location: 'Bellevue, WA (Remote)',
    period: 'Sep 2020 — May 2022',
    tech: 'React Native · TypeScript · Node.js · REST APIs',
    highlights: [
      'Part-time consulting engagement — owned mobile development end-to-end for this lean 2-person software startup.',
    ],
  },
  {
    role: 'Software Engineer → Senior Software Engineer',
    company: 'Vuedata Technologies',
    location: 'Chennai, India',
    period: 'Oct 2016 — May 2021',
    tech: 'React Native · Android (Kotlin/Java) · Node.js · MongoDB · MySQL · Python · PHP · Agora',
    highlights: [
      'Built Neou Fitness (React Native) from Figma to production with live video via Agora WebRTC.',
      'Sole developer for Tentkotta OTT Android platform — ExoPlayer, PayPal/Stripe, Android TV, Fire Stick.',
      'Led a team of 6 on a Magento e-commerce returns app; built custom Android library deployed to Play Store.',
    ],
  },
];

function TimelineList() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const [stemHeight, setStemHeight] = useState(0);

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(() => {
      setStemHeight(ref.current?.offsetHeight ?? 0);
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative pl-8 md:pl-12">
      {/* SVG stem — draws itself via pathLength */}
      {stemHeight > 0 && (
        <svg
          className="absolute left-0 top-0 overflow-visible pointer-events-none"
          style={{ width: '2px', height: stemHeight }}
          fill="none"
        >
          <defs>
            <linearGradient id="stemGrad" x1="0" y1="0" x2="0" y2={stemHeight}
              gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="12%" stopColor="var(--accent)" />
              <stop offset="88%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          {/* Use <path> not <line> — Safari only supports pathLength on <path> */}
          <motion.path
            d={`M1,0 L1,${stemHeight}`}
            stroke="url(#stemGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            style={{ filter: 'drop-shadow(0 0 4px rgba(34,211,238,0.5))' }}
          />
          {/* Traveling glow dot */}
          <motion.circle
            cx="1" r="3.5"
            fill="var(--accent)"
            initial={{ cy: 0, opacity: 0 }}
            animate={isInView ? { cy: [0, stemHeight], opacity: [0, 1, 0] } : {}}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            style={{ filter: 'drop-shadow(0 0 6px var(--accent))' }}
          />
        </svg>
      )}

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
                  boxShadow: '0 0 0 4px var(--accent-glow), 0 0 12px var(--accent)',
                }}
              />

              {/* Card */}
              <motion.div
                className="glass rounded-2xl p-6 md:p-8"
                whileHover={{
                  borderColor: 'var(--border-bright)',
                  boxShadow: '0 0 30px var(--accent-glow)',
                  y: -2,
                }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-lg md:text-xl" style={{ color: 'var(--text)' }}>
                        {exp.role}
                      </h3>
                      {'badge' in exp && exp.badge && (
                        <span
                          className="text-[10px] uppercase tracking-widest font-semibold px-2 py-0.5 rounded-full"
                          style={{
                            background: 'rgba(34,211,238,0.12)',
                            border: '1px solid var(--accent)',
                            color: 'var(--accent)',
                          }}
                        >
                          {exp.badge}
                        </span>
                      )}
                    </div>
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
                      background: 'var(--accent-glow)',
                      border: '1px solid var(--border)',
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
          background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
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
