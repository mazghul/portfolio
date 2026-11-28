import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FadeIn } from '../components/FadeIn';

const EXPERIENCES = [
  {
    role: 'Head of Engineering',
    company: 'Fuze Holdings',
    location: 'Dubai, UAE',
    period: 'Jun 2024 — Present',
    badge: 'Promoted · Apr 2025',
    tech: 'React Native · Expo · EAS · TypeScript · Tamagui · Next.js · Turborepo · Node.js · GraphQL · PostgreSQL · AWS · Stripe · Adapty · Customer.io',
    highlights: [
      'Joined as Senior Software Engineer in Jun 2024, became Tech Lead in Nov 2024 and Head of Engineering in Apr 2025.',
      'Four brands ran on four copied codebases, so every feature was built four times. I proposed one white-label React Native platform and led the team that built it. A new brand now takes three to four days of engineering and goes live in about a week. Eight apps are live on it.',
      'Report to the CEO and set engineering priorities for a team of 10. I own hiring, performance reviews, the engineering budget and release decisions, run release approval through a change advisory board, and stay hands-on with complex mobile and web work.',
      'Hired most of the current engineering team, including the remote contract developers.',
      'Brought AI into our products: an AI coach in the fitness apps, personalised recommendations in Moon Mind and an assistant for creators.',
      'Leading the build of a web platform where smaller creators can set up their own site and installable web app in a day or two, without an app store or our team.',
    ],
  },
  {
    role: 'Lead Mobile Engineer · Contract',
    company: 'ADSS',
    location: 'Abu Dhabi, UAE (remote, through Turing)',
    period: 'Feb 2023 — Jun 2024',
    tech: 'React Native · Expo · EAS · TypeScript · WebSockets · RxJS · Jest · AWS Cognito · Firebase · Sentry',
    highlights: [
      'Built the new Cash Equities product from scratch inside the live ADSS trading app, owning it end to end and delivering the MVP in under three months.',
      'Prices update live on screen over WebSockets, and I kept test coverage at 95%, because in a trading app a wrong number costs a customer real money.',
    ],
  },
  {
    role: 'Lead Mobile Engineer · Contract',
    company: 'Corsica Ferries',
    location: 'France (remote, through Proxify)',
    period: 'Feb 2024 — Jun 2024',
    tech: 'React Native · TypeScript · Redux Toolkit · RTK Query · Kotlin · Swift · SALTO Bluetooth SDK · Jest · EAS · Sentry',
    highlights: [
      'Joined when the team was blocked on a legacy migration and rewrote the entire app, moving it to TypeScript and rebuilding booking, check-in, boarding passes and login.',
      'Wrote native Kotlin and Swift modules for the SALTO Bluetooth SDK so passengers can unlock their cabin doors from the app. Separate native work on startup and screen loading cut app load times by 60%.',
    ],
  },
  {
    role: 'Software Engineer II',
    company: 'Alertive Healthcare → Carbon Health',
    location: 'USA (remote)',
    period: 'May 2021 — Feb 2023',
    badge: 'Acquired by Carbon Health · Sep 2021',
    tech: 'Kotlin · Android · Bluetooth LE · React Native · TypeScript · Node.js · AWS Lambda · DynamoDB · Terraform · PubNub · Firebase · Jest · Detox',
    highlights: [
      'When Carbon Health was deciding whether to buy Alertive, I was one of three engineers they interviewed to judge the product, and after the deal I helped bring the platform across.',
      'Built the Android patient app in Kotlin that connects to Bluetooth medical devices from six manufacturers and reads blood pressure, oxygen, temperature and weight.',
      'Built much of the backend: nine serverless TypeScript services on AWS, managed with Terraform.',
      'Owned billing for remote monitoring and chronic care management. When the 2021 Medicare rules changed, I rebuilt billing around each patient\'s own 30-day cycle instead of the calendar month, so claims went out as soon as a patient qualified.',
    ],
  },
  {
    role: 'Software Engineer → Senior Software Engineer',
    company: 'Vuedata Technologies',
    location: 'Chennai, India',
    period: 'Oct 2016 — May 2021',
    badge: 'Promoted · 2018',
    tech: 'Kotlin · Java · Android · Android TV · ExoPlayer · React Native · Vue Storefront · Magento 2 · Node.js · PHP · Laravel · MySQL · MongoDB · Agora',
    highlights: [
      'Sole Android developer for Tentkotta, a streaming service on phones, Android TV, Fire Stick, Kindle and Lyca set-top boxes, with ExoPlayer, PayPal and Stripe.',
      'Lead developer on the Ingredients Online B2B marketplace, built on Vue Storefront and Magento 2, with Salesforce and HubSpot integration.',
      'For Relief Factor, worked on the move to a Magento 2 and Vue Storefront store, and led a team of six on a React Native returns app with a custom Android library inside it.',
      'Added live video classes to the NEOU Fitness app using Agora.',
    ],
  },
  {
    role: 'Freelance Mobile Engineer',
    company: 'Selected freelance projects',
    location: 'Remote',
    period: 'Freelance',
    tech: 'React Native · Expo · TypeScript · Kotlin · Swift · Stripe · Auth0 · AWS Amplify · Algolia',
    highlights: [
      'Carde.io (gaming, USA): tech lead for a white-label tournament app for card game publishers, released as Kryptik and MetaZoo from one codebase.',
      'TheraCentric (physical therapy, USA, via Ventrk): built the Kotlin workout engine behind the guided exercise sessions and connected it to React Native.',
      'Grover (e-commerce, Germany): replaced the web checkout with native Apple Pay and Google Pay.',
      'BlackBook (social, UK): took over a broken codebase mid-migration and had the app live within three months.',
      'Lemontaps (B2B SaaS, Germany): built most of the mobile app sales teams use at trade shows to capture leads and export them to Salesforce and other CRMs.',
      'HealAZ (healthcare, USA): sole developer, taking the app from design files to its first TestFlight release in two months.',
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
