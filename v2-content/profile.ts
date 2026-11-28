/**
 * profile.ts — the single source of facts for the new site (v2).
 *
 * Every title, date, number and company name on the site and in ZAM should be
 * read from here, so the site and the resume cannot drift apart again.
 *
 * Source of truth: resume.html and NOTES.md in the mazghul/resume repo.
 * Rule: if a fact is not in the resume or NOTES.md, it does not go in this file.
 * Open questions are marked `TODO (Maz)` in comments, not filled with guesses.
 */

// ─── Types ────────────────────────────────────────────────────────────────

/** A month in `YYYY-MM` form, for sorting and timelines. */
export type YearMonth = `${number}-${number}`;

export interface DateRange {
  start: YearMonth;
  /** `null` means "Present". */
  end: YearMonth | null;
  /** The exact label shown on the resume, e.g. "Jun 2024 – Present". */
  label: string;
}

export interface ContactLink {
  kind: 'email' | 'website' | 'github' | 'linkedin' | 'phone';
  label: string;
  href: string;
}

export interface RoleStep {
  title: string;
  /** Month the title started, as the resume gives it. */
  from: YearMonth;
  label: string;
}

export interface ClientEngagement {
  id: string;
  client: string;
  sector: string;
  location: string;
  /** The agency or platform the contract ran through. */
  via: string;
  period: DateRange;
  highlights: string[];
  tech: string[];
}

export interface Job {
  id: string;
  company: string;
  /** Extra context shown after the company name, e.g. an earlier name. */
  companyNote?: string;
  location: string;
  period: DateRange;
  /** Titles held, oldest first. */
  roles: RoleStep[];
  /** The role line exactly as the resume prints it. */
  roleLine: string;
  highlights: string[];
  tech: string[];
  /** Contract work done for clients under this entry. */
  clients?: ClientEngagement[];
  /** Slug of the case study that tells this story in depth, if any. */
  caseStudy?: string;
}

export interface FreelanceProject {
  id: string;
  name: string;
  sector: string;
  region: string;
  /** Agency the work came through, if any. */
  via?: string;
  /** Plain description taken from the resume. Freelance work stays undated. */
  summary: string;
  tech: string[];
}

export interface SideProject {
  id: string;
  name: string;
  /** Only set where the resume gives a year. */
  year?: number;
  summary: string;
  tech: string[];
}

export interface Education {
  qualification: string;
  institution: string;
  period: { start: number; end: number };
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface ArcStep {
  year: number;
  title: string;
  context: string;
}

export interface KeyFact {
  id: string;
  /** How the number is written in prose, e.g. "eight live apps". */
  text: string;
  /** Where it comes from, so it can be checked. */
  source: 'resume' | 'notes';
}

export interface Profile {
  name: string;
  shortName: string;
  headline: string;
  location: string;
  yearsLabel: string;
  summary: string[];
  contact: ContactLink[];
  arc: ArcStep[];
  employment: Job[];
  freelance: FreelanceProject[];
  sideProjects: SideProject[];
  education: Education[];
  skills: SkillGroup[];
  keyFacts: KeyFact[];
}

// ─── Data ─────────────────────────────────────────────────────────────────

export const profile: Profile = {
  name: 'Mazhar Syed Asan',
  shortName: 'Maz',
  headline: 'Head of Engineering · Mobile, Web & Backend',
  location: 'Abu Dhabi, UAE',
  yearsLabel: '10+ years',

  summary: [
    'Engineering leader with 10+ years of building mobile, web and backend products. When I joined Fuze, four brands ran on four copied codebases. I proposed one white-label platform and led the build, and it now runs eight live apps with more than 2,000 active paying subscribers. I joined as a Senior Software Engineer in 2024, became Head of Engineering within ten months, and now lead a team of ten.',
    'Before Fuze I worked with large companies in healthcare, finance, travel and e-commerce, and with startups that needed an app live in weeks.',
  ],

  contact: [
    { kind: 'email', label: 'mazghul@gmail.com', href: 'mailto:mazghul@gmail.com' },
    { kind: 'website', label: 'mazhar.pages.dev', href: 'https://mazhar.pages.dev' },
    { kind: 'github', label: 'github.com/mazghul', href: 'https://github.com/mazghul' },
    { kind: 'linkedin', label: 'linkedin.com/in/mazghul', href: 'https://linkedin.com/in/mazghul' },
    // TODO (Maz): confirm whether the phone number should be shown on the public site.
    { kind: 'phone', label: '+971 54 572 2994', href: 'tel:+971545722994' },
  ],

  arc: [
    { year: 2016, title: 'Software Engineer', context: 'Vuedata · OTT & Android' },
    { year: 2018, title: 'Senior Software Engineer', context: 'Vuedata · led team of 6' },
    { year: 2021, title: 'Software Engineer II', context: 'Carbon Health · US healthtech' },
    { year: 2023, title: 'Lead Mobile Engineer', context: 'Fintech and travel contracts' },
    { year: 2025, title: 'Head of Engineering', context: 'Fuze · white-label apps' },
  ],

  employment: [
    {
      id: 'fuze',
      company: 'Fuze Holdings',
      location: 'Dubai, UAE',
      period: { start: '2024-06', end: null, label: 'Jun 2024 – Present' },
      roles: [
        { title: 'Senior Software Engineer', from: '2024-06', label: 'Jun 2024' },
        { title: 'Tech Lead', from: '2024-11', label: 'Nov 2024' },
        { title: 'Head of Engineering', from: '2025-04', label: 'Apr 2025 – Present' },
      ],
      roleLine:
        'Head of Engineering, Apr 2025 – Present · Tech Lead, Nov 2024 · Senior Software Engineer, Jun 2024',
      highlights: [
        'Four copied codebases meant every feature was built four times. I proposed replacing them with one white-label React Native platform and led the team that built it. A new brand now takes three to four days of engineering and goes live in about a week, depending on app store review and legal documents. Eight apps are live on it, from fitness brands like Get It Done and GrowGirl to Proshop for golf.',
        'I report to the CEO and set engineering priorities for a team of 10. I own hiring, performance reviews, the engineering budget and release decisions, run release approval through a change advisory board, and stay hands-on with complex mobile and web work.',
        'Hired most of the current engineering team, including the remote contract developers. Replacing several paid third-party services with our own builds cut our costs and keeps the team lean. We take on hard deadlines and plan the work to meet them.',
        'Extended the platform into golf with Proshop, which offers video coaching, round tracking and course maps for more than 40,000 courses. Voxa and InOne are being built on it, and Plate, a food social app, is close to launch.',
        'Leading the build of a web platform for smaller creators. A creator can set up their own site and installable web app in a day or two, with no app store or company registration and without needing our team. Creators who grow move up to a full white-label app. Built as a Turborepo monorepo with Next.js, React and a shared design system.',
        'Brought AI into our products, with an AI coach in the fitness apps, personalised recommendations in Moon Mind and an assistant for creators. Inside the team, engineers use AI agents for first drafts and tests, but every change is read and owned by an engineer, gets an automated AI review and passes the change advisory board before it reaches eight apps.',
      ],
      tech: [
        'React Native', 'Expo', 'EAS', 'TypeScript', 'Tamagui', 'TanStack Query', 'Next.js', 'Vite',
        'PWA', 'Turborepo', 'Storybook', 'Node.js', 'GraphQL', 'PostgreSQL', 'AWS microservices',
        'Stripe', 'Adapty', 'Customer.io', 'Firebase', 'Mixpanel', 'Sentry', 'GitHub Actions', 'Claude Code',
      ],
      caseStudy: 'fuze-white-label-platform',
      // TODO (Maz): the resume names Get It Done, GrowGirl and Proshop as live, plus Moon Mind
      // in the AI line. Confirm the full list of the eight live apps before the product wall
      // names them. (The old site also listed My Ultra and Ellevate; not confirmed.)
      // TODO (Maz): NOTES.md says the Amanah Gold app (2025 to 2026) exists but is not described yet.
    },
    {
      id: 'contract',
      company: 'Lead Mobile Engineer, Contract',
      companyNote: 'Remote, through Turing and Proxify',
      location: 'Remote',
      period: { start: '2023-02', end: '2024-06', label: 'Feb 2023 – Jun 2024' },
      roles: [{ title: 'Lead Mobile Engineer', from: '2023-02', label: 'Feb 2023 – Jun 2024' }],
      roleLine: 'Lead Mobile Engineer, Contract · Remote, through Turing and Proxify',
      highlights: [],
      tech: [],
      clients: [
        {
          id: 'ads-securities',
          client: 'ADS Securities',
          sector: 'Fintech',
          location: 'Abu Dhabi',
          via: 'Turing',
          period: { start: '2023-02', end: '2024-06', label: 'Feb 2023 – Jun 2024' },
          highlights: [
            'Built the new Cash Equities product from scratch inside the live ADSS trading app, owning it end to end and delivering the MVP in under three months.',
            'Prices update live on screen, and I kept test coverage at 95%, because in a trading app a wrong number costs a customer real money.',
          ],
          tech: [
            'React Native', 'Expo', 'EAS', 'TypeScript', 'WebSockets', 'RxJS', 'Jest', 'AWS Cognito',
            'Firebase', 'Sentry', 'Tailwind',
          ],
        },
        {
          id: 'corsica-ferries',
          client: 'Corsica Ferries',
          sector: 'Travel',
          location: 'France',
          via: 'Proxify',
          period: { start: '2024-02', end: '2024-06', label: 'Feb 2024 – Jun 2024' },
          highlights: [
            'Joined when the team was blocked on a legacy migration and rewrote the entire app, moving it to TypeScript and rebuilding booking, check-in, boarding passes and login on a cleaner foundation.',
            'Passengers can now unlock their cabin doors over Bluetooth using the native Kotlin and Swift modules I wrote. Native work on startup and screen loading also cut app load times by 60%.',
          ],
          tech: [
            'React Native', 'TypeScript', 'Redux Toolkit', 'RTK Query', 'React Native Paper', 'Kotlin',
            'Swift', 'SALTO Bluetooth SDK', 'Jest', 'EAS', 'Sentry',
          ],
        },
      ],
    },
    {
      id: 'carbon-health',
      company: 'Alertive Healthcare → Carbon Health',
      companyNote:
        'Alertive Healthcare, formerly Sentinel Healthcare, acquired by Carbon Health in Sep 2021',
      location: 'USA, remote',
      period: { start: '2021-05', end: '2023-02', label: 'May 2021 – Feb 2023' },
      roles: [{ title: 'Software Engineer II', from: '2021-05', label: 'May 2021 – Feb 2023' }],
      roleLine:
        'Software Engineer II · Alertive Healthcare, formerly Sentinel Healthcare, acquired by Carbon Health in Sep 2021',
      highlights: [
        'Worked on the remote patient monitoring platform through every stage of the company. When Carbon Health was deciding whether to buy Alertive, I was one of three engineers they interviewed to judge the product, and after the deal I helped bring the platform across.',
        'Built the Android patient app in Kotlin that connects to Bluetooth medical devices from six manufacturers, including iHealth, Lifesense, Zewa and Jumper, and reads blood pressure, oxygen, temperature and weight. It also has a caregiver mode and live updates through PubNub and Firebase.',
        'Built a fever tracking app during COVID that pairs with iHealth Bluetooth thermometers.',
        'Built much of the backend, which runs as nine serverless TypeScript services on AWS covering billing, clinical data, devices, notifications, partners and users, all managed with Terraform.',
        "Owned billing for remote monitoring and chronic care management. When the 2021 Medicare rules changed, I rebuilt billing around each patient's own 30-day cycle instead of the calendar month, so we could bill as soon as a patient qualified and stopped losing revenue.",
        'Connected cellular medical devices from BodyTrace and Tellihealth, so patients without a smartphone could still send readings, and linked the platform to hospital record systems through Redox and Elation.',
        'Built the worklists clinicians use to see which patients need attention first, and the vitals reports sent to patients.',
      ],
      tech: [
        'Kotlin', 'Android', 'Bluetooth LE', 'React Native', 'TypeScript', 'Node.js', 'AWS Lambda',
        'DynamoDB', 'EventBridge', 'SQS', 'SNS', 'Kinesis', 'Cognito', 'MySQL', 'Terraform', 'PubNub',
        'Firebase', 'Redox', 'Twilio', 'Jest', 'Detox',
      ],
      caseStudy: 'carbon-health-remote-monitoring',
    },
    {
      id: 'vuedata',
      company: 'Vuedata Technologies',
      location: 'Chennai, India',
      period: { start: '2016-10', end: '2021-05', label: 'Oct 2016 – May 2021' },
      roles: [
        { title: 'Software Engineer', from: '2016-10', label: 'Oct 2016' },
        // The resume gives the year of promotion only, not the month.
        { title: 'Senior Software Engineer', from: '2018-01', label: '2018' },
      ],
      roleLine:
        'Software Engineer, promoted to Senior Software Engineer in 2018 · client projects in the US and India',
      highlights: [
        'Sole Android developer for Tentkotta, a streaming service on phones, Android TV, Fire Stick, Kindle and Lyca set-top boxes. Moved playback to ExoPlayer, added continue watching, PayPal and Stripe, push notifications through Amazon SNS and partner logins for Lyca and SunNXT, and built the Node.js APIs and a customer support portal behind it.',
        'Lead developer on the Ingredients Online B2B marketplace, built on Vue Storefront and Magento 2, with warehouse-level stock, tiered pricing, Salesforce and HubSpot integration for buyer leads, and Node.js shipping and search APIs.',
        'Led a team of six on a React Native returns app for Relief Factor, and built the custom Android library inside an app we shipped to the Play Store, with Bitrise CI.',
        'Built a B2B ordering portal for Diamond Foundry in Laravel and React with ShipStation shipping, and a Magento integration service using Docker and RabbitMQ.',
        'Added live video classes to the NEOU Fitness app using Agora.',
      ],
      tech: [
        'Kotlin', 'Java', 'Android', 'Android TV', 'ExoPlayer', 'React Native', 'Redux', 'Vue.js',
        'Vue Storefront', 'Magento 2', 'PHP', 'Laravel', 'Node.js', 'MySQL', 'MongoDB', 'RabbitMQ',
        'Docker', 'Salesforce', 'HubSpot', 'Python', 'Agora', 'Firebase', 'Bitrise', 'Fastlane',
      ],
    },
  ],

  // Freelance projects stay undated (fixed decision in NOTES.md).
  freelance: [
    {
      id: 'lemontaps',
      name: 'Lemontaps',
      sector: 'B2B SaaS',
      region: 'Germany',
      summary:
        'Built most of the mobile app that sales teams use at trade shows to capture leads: business card and badge scanning, offline mode that syncs later, voice notes, AI contact enrichment and contact export to Salesforce and other CRMs. Also added single sign-on from the app into the web platform.',
      tech: ['React Native', 'Expo', 'TypeScript', 'Auth0', 'Salesforce', 'CRM APIs', 'Sentry'],
    },
    {
      id: 'grover',
      name: 'Grover',
      sector: 'E-commerce',
      region: 'Germany',
      summary:
        "Replaced the web checkout with native Apple Pay and Google Pay on Europe's largest tech rental platform.",
      tech: ['React Native', 'TypeScript', 'Swift', 'Kotlin', 'Apple Pay', 'Google Pay', 'ixopay', 'feature flags'],
    },
    {
      id: 'blackbook',
      name: 'BlackBook',
      sector: 'Social',
      region: 'UK',
      summary:
        'Took over a broken codebase in the middle of a migration, delivered the first working Android build, and added social login, Algolia search and over-the-air updates, with the app live within three months.',
      tech: ['React Native', 'Expo', 'EAS', 'TypeScript', 'Firebase', 'Algolia', 'Google Cloud', 'Sentry'],
    },
    {
      id: 'carde-io',
      name: 'Carde.io',
      sector: 'Gaming',
      region: 'USA',
      summary:
        'Tech lead for a white-label tournament app used by card game publishers, released as Kryptik and MetaZoo from a single codebase, with events, tickets, decks, rankings and Stripe ticket sales.',
      tech: ['React Native', 'Expo', 'TypeScript', 'React Query', 'Redux Toolkit', 'Stripe', 'Auth0', 'LaunchDarkly', 'Sentry'],
    },
    {
      id: 'healaz',
      name: 'HealAZ',
      sector: 'Healthcare',
      region: 'USA',
      summary:
        'Sole developer, taking the app from design files to its first TestFlight release in two months, with medication tracking, Apple Health and Health Connect, and the AWS backend set up in Terraform.',
      tech: ['React Native', 'Expo', 'AWS Amplify', 'AppSync GraphQL', 'Cognito', 'Terraform', 'Jest'],
    },
    {
      id: 'theracentric',
      name: 'TheraCentric',
      sector: 'Physical therapy',
      region: 'USA',
      via: 'Ventrk',
      summary:
        "Built the Kotlin workout engine behind the app's guided exercise sessions, with timers, supersets, audio cues and video tips, published it as a private Android package and connected it to React Native.",
      tech: ['Kotlin', 'Android', 'React Native', 'Firebase', 'Detox', 'Bitrise', 'App Center'],
    },
  ],

  sideProjects: [
    {
      id: 'bus-tracker',
      name: 'Bus tracker',
      year: 2014,
      summary:
        "In college nobody knew when the bus would arrive, so I taught myself Android and built an app that used the driver's phone as a GPS tracker to show every college bus live on a map. That app is how I got into software.",
      tech: ['Android'],
    },
    {
      id: 'zam',
      name: 'ZAM',
      summary:
        'Rather than a static CV page, my portfolio has ZAM, which is MAZ spelled backwards. It is an AI version of me that answers questions about my work by voice or text in five languages, running on Llama 3.3 through Groq.',
      tech: ['Llama 3.3', 'Groq'],
    },
    {
      id: 'keepsift',
      name: 'KeepSift',
      summary:
        "Instead of paying a monthly subscription for a phone cleaner app, I built my own in Swift and SwiftUI. It covers what the paid apps do, finding and compressing the biggest videos and grouping similar shots, and adds things I wanted that they don't have, like turning Live Photos into stills and a quick review queue. Everything runs on the phone, so no photo ever leaves it.",
      tech: ['Swift', 'SwiftUI'],
    },
  ],

  education: [
    { qualification: 'PG Program in IoT', institution: 'BITS Pilani WILP', period: { start: 2018, end: 2019 } },
    { qualification: 'Bachelor of Engineering', institution: 'Anna University', period: { start: 2012, end: 2016 } },
  ],

  skills: [
    {
      group: 'Mobile',
      items: ['React Native', 'Expo', 'EAS and OTA updates', 'TypeScript', 'Kotlin', 'Swift', 'Java', 'Android', 'Android TV', 'native modules', 'Bluetooth LE'],
    },
    {
      group: 'Web',
      items: ['React', 'Next.js', 'Vue Storefront', 'Vite', 'PWA', 'Tailwind CSS', 'Storybook', 'design systems'],
    },
    {
      group: 'Backend & cloud',
      items: ['Node.js', 'GraphQL', 'REST', 'WebSockets', 'AWS Lambda', 'DynamoDB', 'EventBridge', 'SQS', 'Cognito', 'Terraform', 'PostgreSQL', 'MySQL', 'MongoDB', 'PHP', 'Laravel', 'Docker', 'RabbitMQ'],
    },
    {
      group: 'Integrations',
      items: ['Salesforce', 'HubSpot', 'Stripe', 'Apple Pay', 'Google Pay', 'Redox', 'Twilio', 'Auth0', 'Algolia', 'Agora'],
    },
    {
      group: 'AI',
      items: ['Chat assistants and recommendations in products', 'LLM APIs such as Llama on Groq', 'prompt design and retrieval', 'Claude Code and Cursor with parallel agents', 'AI pull request review with Claude and Bugbot'],
    },
    {
      group: 'Delivery',
      items: ['GitHub Actions', 'Turborepo', 'Jest', 'Vitest', 'Playwright', 'Detox', 'Sentry', 'Firebase', 'Stripe', 'Adapty'],
    },
  ],

  // Every number the site is allowed to use. If it is not here, do not print it.
  keyFacts: [
    { id: 'years', text: '10+ years', source: 'resume' },
    { id: 'fuze-live-apps', text: 'eight live apps', source: 'resume' },
    { id: 'fuze-subscribers', text: 'more than 2,000 active paying subscribers', source: 'resume' },
    { id: 'fuze-team', text: 'a team of 10', source: 'resume' },
    { id: 'fuze-promotion', text: 'Head of Engineering within ten months', source: 'resume' },
    { id: 'fuze-codebases', text: 'four brands on four copied codebases', source: 'resume' },
    { id: 'fuze-brand-effort', text: 'three to four days of engineering for a new brand', source: 'notes' },
    { id: 'fuze-brand-launch', text: 'live in about a week, depending on app store review and legal documents', source: 'notes' },
    { id: 'proshop-courses', text: 'course maps for more than 40,000 courses', source: 'resume' },
    { id: 'creator-setup', text: 'a creator site and installable web app in a day or two', source: 'notes' },
    { id: 'ads-mvp', text: 'MVP in under three months', source: 'resume' },
    { id: 'ads-coverage', text: 'test coverage at 95%', source: 'resume' },
    { id: 'corsica-load', text: 'cut app load times by 60%', source: 'resume' },
    { id: 'carbon-engineers-interviewed', text: 'one of three engineers interviewed to judge the product', source: 'notes' },
    { id: 'carbon-manufacturers', text: 'Bluetooth medical devices from six manufacturers', source: 'resume' },
    { id: 'carbon-services', text: 'nine serverless TypeScript services on AWS', source: 'resume' },
    { id: 'carbon-billing-rule', text: '16 days of readings in a 30-day period', source: 'notes' },
    { id: 'vuedata-team', text: 'led a team of six', source: 'resume' },
    { id: 'healaz-testflight', text: 'first TestFlight release in two months', source: 'resume' },
    { id: 'blackbook-live', text: 'live within three months', source: 'resume' },
  ],
};
