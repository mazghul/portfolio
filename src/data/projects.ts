export type Category =
  | 'All'
  | 'White Label'
  | 'Healthcare'
  | 'E-Commerce'
  | 'Social Media'
  | 'OTT / Media'
  | 'FinTech'
  | 'Fitness'
  | 'Wellness'
  | 'Gaming'
  | 'Loyalty'
  | 'Web'
  | 'AI';

export interface ProjectApp {
  name: string;
  url?: string;
}

export interface Project {
  id: string;
  num: string;
  name: string;
  role: string;
  /** A project can belong to multiple categories */
  categories: Exclude<Category, 'All'>[];
  tech: string;
  description: string;
  highlights: string[];
  apps?: ProjectApp[];
  link?: string;
}

export const CATEGORIES: Category[] = [
  'All',
  'AI',
  'White Label',
  'Fitness',
  'Wellness',
  'Healthcare',
  'OTT / Media',
  'FinTech',
  'Gaming',
  'E-Commerce',
  'Social Media',
  'Loyalty',
  'Web',
];

export const CATEGORY_COLOR: Record<Exclude<Category, 'All'>, string> = {
  'White Label': '#22D3EE',
  Healthcare:    '#34D399',
  Fitness:       '#F472B6',
  Wellness:      '#6EE7B7',
  'OTT / Media': '#A78BFA',
  'E-Commerce':  '#FB923C',
  Loyalty:       '#FCD34D',
  FinTech:       '#60A5FA',
  'Social Media':'#FBBF24',
  Gaming:        '#C084FC',
  Web:           '#4ADE80',
  AI:            '#818CF8',
};

export const PROJECTS: Project[] = [

  // ── FUZE HOLDINGS ─────────────────────────────────────────────────

  {
    id: 'fuze-fitness',
    num: '01',
    name: 'Fuze Fitness Platform',
    role: 'Head of Engineering · Fuze Holdings, Dubai',
    categories: ['White Label', 'Fitness'],
    tech: 'React Native · Expo · GraphQL · TypeScript · AWS Microservices · EAS · Adapty · Customer.io · Next.js',
    description:
      'As Head of Engineering, built and scaled the full engineering function — hiring, roadmap, and architecture — delivering a suite of 6 white-label fitness apps from a single modular Expo codebase, each independently branded and live on both stores.',
    highlights: [
      'Promoted twice in under a year: Senior Mobile Engineer → Technical Lead (Nov 2024) → Head of Engineering (Apr 2025).',
      'Built the engineering team from scratch: defined leveling rubrics, led 20+ interviews, grew team to 10+ engineers across mobile, backend, and AI.',
      'Architected a white-label platform reducing per-app launch cost by ~70% — single Expo + AWS Microservices codebase powering 6 live apps.',
      'Owned technical roadmap, RFC process, code review standards, and App Store strategy end-to-end.',
      'Integrated Adapty for in-app subscriptions and Customer.io for push/email automation across all apps.',
    ],
    apps: [
      { name: 'GetItDone.fitness', url: 'https://getitdone.fitness' },
      { name: 'GrowGirl', url: 'https://growgirl.app' },
      { name: 'My Ultra', url: 'https://apps.apple.com/gb/app/my-ultra/id6670209007' },
      { name: 'Ellevate', url: 'https://ellevate.app' },
    ],
  },

  {
    id: 'proshop',
    num: '02',
    name: 'ProShop — Golf Coaching',
    role: 'Head of Engineering · Fuze Holdings, Dubai',
    categories: ['Fitness', 'White Label'],
    tech: 'React Native · Expo · TypeScript · GraphQL · AWS · EAS · Adapty · Video Streaming',
    description:
      'Golf instruction platform connecting players with world-class professional coaches — video lessons, GPS maps for 40,000+ courses, round tracking, skill benchmarking, and a social Clubhouse community.',
    highlights: [
      'Architected and led the full mobile platform as Technical Lead within the Fuze white-label system.',
      'Delivered video-led coaching: structured programs, pro series, and skill-level content filtering.',
      'Built TESTZONE — a round tracking and analytics module for scoring and swing analysis.',
      'Integrated GPS maps covering 40k+ golf courses worldwide for on-course stat tracking.',
      'Launched Clubhouse social features for coaching groups and friend connections.',
      'Subscription model with monthly/annual plans and a 7-day free trial onboarding flow.',
    ],
    link: 'https://proshop.app',
  },

  {
    id: 'moonmind',
    num: '03',
    name: 'Moon Mind',
    role: 'Head of Engineering · Fuze Holdings, Dubai',
    categories: ['Wellness', 'White Label', 'AI'],
    tech: 'React Native · Expo · TypeScript · Python · AWS · GraphQL · EAS',
    description:
      'Wellness app for daily rituals, breathwork, and lunar living — helping users reduce tension, understand their emotions, and return to a calm, grounded state through quick personalized practices.',
    highlights: [
      'Led architecture and engineering team for this white-label wellness app within the Fuze platform.',
      'Built "Ritual of the Moment" — a personalized practice engine based on the user\'s current emotional state.',
      'Delivered 70+ guided practices: breathwork, sound frequencies, mood journaling, and a lunar calendar.',
      'Implemented state-based UX: Calm / Focused / Energized / Grounded — instant practice recommendations.',
      'Live on App Store (Health & Fitness, rated 5.0) with monthly/annual Premium in-app purchases.',
    ],
    link: 'https://apps.apple.com/ae/app/moonmind/id6743325055',
  },

  {
    id: 'fuze-social-sdk',
    num: '04',
    name: 'Fuze Social SDK',
    role: 'Head of Engineering · Fuze Holdings, Dubai',
    categories: ['White Label', 'Social Media'],
    tech: 'React Native · TypeScript · GraphQL · AWS · Node.js · REST APIs',
    description:
      'Designed and built a pluggable social engine SDK — a drop-in module that can be integrated into any Fuze white-label app, powering feeds, communities, coaching groups, and social interactions platform-wide.',
    highlights: [
      'Architected the SDK as a standalone module installable across all 6+ Fuze apps from one source.',
      'Built core social primitives: feeds, follows, likes, comments, and community groups.',
      'Abstracted social logic from app-specific UI so each brand can fully customise the experience.',
      'Integrated with shared AWS backend and GraphQL APIs for real-time cross-app data sync.',
    ],
  },

  // ── WHITE LABEL (other) ───────────────────────────────────────────

  {
    id: 'cardio',
    num: '05',
    name: 'Carde.io',
    role: 'Lead Mobile Engineer · Abu Dhabi, UAE',
    categories: ['White Label', 'Gaming'],
    tech: 'React Native · Expo · TypeScript · GraphQL · Node.js · Stripe · Cognito · EAS · Jest',
    description:
      'White-label event management platform for trading card game (TCG) communities — score creation, management, and reporting across multiple branded clients from a single codebase. Used by game stores, influencers, and publishers worldwide.',
    highlights: [
      'Led and directed the mobile team from architecture through to App Store launch.',
      'Architected multi-brand rollout from a single codebase with extensive per-client customisation.',
      'Engineered score creation, event management, and live reporting flows for TCG events.',
      'Implemented Stripe subscriptions and one-time App Store purchases for premium features.',
      'Ran sprint planning, code reviews, UX/QA coordination, and post-launch support.',
    ],
  },

  {
    id: 'corsica',
    num: '06',
    name: 'Corsica Ferries',
    role: 'Lead Mobile Engineer · France (Remote via Proxify)',
    categories: ['White Label'],
    tech: 'React Native · Expo · TypeScript · RTK Query · Redux · Kotlin · Swift · SALTO SDK · Sentry · EAS',
    description:
      'Joined when the team was completely blocked by legacy code. Took full ownership — migrated the codebase, built a native Bluetooth SDK bridge for keyless cabin access, and shipped a fully revamped app in 4 months.',
    highlights: [
      'Migrated the entire app from JavaScript to TypeScript, immediately unblocking the stalled team.',
      'Built a Native Module Bridge (Kotlin/Swift) for SALTO Bluetooth SDK — enabling keyless ship cabin access via mobile.',
      'Delivered ticket booking, reservation management, check-in, boarding plans, and a loyalty rewards system.',
      'Implemented state management with Redux/RTK Query for a performant, responsive UX.',
      'Improved app performance by 60%; earned direct recognition from the Corsica Ferries CEO.',
    ],
  },

  // ── HEALTHCARE ────────────────────────────────────────────────────

  {
    id: 'carbon',
    num: '07',
    name: 'Carbon Health',
    role: 'Software Engineer II · USA (Remote Contract)',
    categories: ['Healthcare'],
    tech: 'React Native · Node.js · TypeScript · AWS Lambda · DynamoDB · SQLite · Kotlin · Android · Detox · Jest',
    description:
      'Enhanced Carbon Health patient and provider apps with an RPM (Remote Patient Monitoring) platform — integrating IoT devices, building Node.js APIs, and implementing healthcare billing codes that increased revenue by 20%.',
    highlights: [
      'Joined via Alertive Healthcare acquisition (Sept 2021) — integrated IoT health devices and rebranded the Carbon RPM app.',
      'Built REST APIs for mobile and web portal using Node.js; owned the billing module end-to-end.',
      'Implemented CCM codes for Chronic Care Management, driving a 20% revenue increase.',
      'Enhanced SQLite for offline data reliability; authored comprehensive Detox + Jest test suites.',
      'Transitioned legacy code to a serverless microservices architecture for scalability.',
    ],
  },

  {
    id: 'magnolia',
    num: '08',
    name: 'HealAZ (fka Magnolia Point)',
    role: 'Technical Lead · USA (via Proxify)',
    categories: ['Healthcare'],
    tech: 'React Native · Expo · GraphQL · Node.js · TypeScript · AWS Cognito · Sentry · Redux Toolkit · Jest',
    description:
      'Built a healthcare mobile app from scratch — now rebranded as HealAZ. Converted Adobe XD designs into 10+ screens with wizard onboarding, GraphQL APIs, AWS Cognito auth, and push notifications. First TestFlight in 2 months.',
    highlights: [
      'Single-handedly converted Adobe XD designs into a fully functional React Native app.',
      'Created an intuitive wizard-style onboarding module for health tracker setup.',
      'Implemented AWS Cognito for authentication, token refresh, and HIPAA-aligned data flows.',
      'Built both local and remote push notifications for patient engagement.',
      'Adopted TDD with Jest throughout; released first TestFlight with 10+ screens in 2 months.',
    ],
  },

  {
    id: 'theracentric',
    num: '09',
    name: 'TheraCentric',
    role: 'Lead Mobile Engineer · Remote (via Ventrk)',
    categories: ['Healthcare', 'Fitness'],
    tech: 'React Native · Node.js · MySQL · Kotlin · Redux Toolkit · Detox · Jest · Fastlane · Bitrise',
    description:
      'Patient and provider exercise rehabilitation app — a unified React Native app delivering guided video exercise programs to patients and care plan management tools to providers.',
    highlights: [
      'Led end-to-end development as part of a 3-person team from inception to Play Store launch.',
      'Translated Figma designs into pixel-perfect screens across separate patient and provider flows.',
      'Engineered a custom Native Android library in Kotlin (published as .aar via GitHub Packages) for complex video exercise rendering.',
      'Built the backend API with Node.js and MySQL; implemented Redux Toolkit with persistent storage.',
      'Achieved comprehensive test coverage with Jest + Detox; automated CI/CD via Fastlane and Bitrise.',
    ],
  },

  // ── FITNESS ───────────────────────────────────────────────────────

  {
    id: 'neou',
    num: '10',
    name: 'Neou Fitness',
    role: 'Senior Mobile Engineer · Vuedata Technologies',
    categories: ['Fitness', 'OTT / Media'],
    tech: 'React Native · Redux Toolkit · Node.js · MongoDB · Agora WebRTC · Bitrise · Fastlane · Firebase',
    description:
      'Built a React Native OTT fitness app from Figma to production — live video conferencing via Agora WebRTC, large-list optimisation, and a full Fastlane/Bitrise CI/CD pipeline. Launched ahead of schedule.',
    highlights: [
      'Developed the full app from Figma designs; deployed to iOS and Android stores.',
      'Implemented live video conferencing using Agora SDK for real-time instructor-led fitness classes.',
      'Applied OTT best practices for smooth video playback and large-list performance.',
      'Established CI/CD pipeline using Fastlane and Bitrise for automated releases.',
    ],
    link: 'https://neoufitness.com/app/',
  },

  // ── OTT / MEDIA ───────────────────────────────────────────────────

  {
    id: 'tentkotta',
    num: '11',
    name: 'Tentkotta OTT',
    role: 'Sole Developer → Senior Engineer · Vuedata Technologies',
    categories: ['OTT / Media'],
    tech: 'Android (Java/Kotlin) · Node.js · PHP (Kohana) · MySQL · Amazon SNS · Firebase · ExoPlayer · Stripe · PayPal',
    description:
      'Sole developer and product owner for Tentkotta — a Tamil OTT platform — across mobile, Android TV, Amazon Fire Stick, Kindle, and Lyca STB. Built from scratch, migrated to ExoPlayer, and integrated Lyca/SunNXT partnerships.',
    highlights: [
      'Built the entire Android platform from scratch as the sole developer; shipped to Play Store.',
      'Migrated the video player to ExoPlayer, reducing buffer time and improving quality selection.',
      'Integrated PayPal and Stripe subscription payment methods.',
      'Led Lyca and SunNXT integration, defining cross-platform user access roles.',
      'Implemented push notifications via Amazon SNS and Firebase; built a customer support portal.',
    ],
    link: 'https://www.tentkotta.com/',
  },

  // ── FINTECH ───────────────────────────────────────────────────────

  {
    id: 'ads',
    num: '12',
    name: 'ADSS — Cash Equities',
    role: 'Lead Mobile Engineer · Abu Dhabi, UAE (via Proxify)',
    categories: ['FinTech'],
    tech: 'React Native · Expo · WebSockets · TypeScript · RXJS · Jest · AWS Cognito · EAS · Firebase · Sentry',
    description:
      'Built a complete Cash Equities trading module from scratch inside the existing ADSS trading app — covering Home, Search, Products, Accounts, and live trading with real-time WebSocket data and 95% test coverage.',
    highlights: [
      'Delivered Cash Equities MVP across 5 core screens in under 3 months with multiple CEO-level demos.',
      'Integrated REST and WebSocket APIs for real-time trading data with efficient caching strategies.',
      'Maintained 95% test coverage with unit and integration tests throughout.',
      'Integrated Firebase analytics with custom trading interaction events.',
      'Managed CI/CD via Expo EAS with OTA updates; coordinated efficient App Store release cycles.',
    ],
  },

  // ── E-COMMERCE ────────────────────────────────────────────────────

  {
    id: 'grover',
    num: '13',
    name: 'Grover — Payments',
    role: 'Senior Software Engineer · Remote (via Proxify)',
    categories: ['E-Commerce'],
    tech: 'React Native · TypeScript · Swift · Kotlin · ixopay · Apple Pay · Google Pay · Redux Toolkit · Node.js',
    description:
      'Embedded in Grover\'s payments team to modernize their rental platform — replacing a legacy webview payment system with a fully native React Native solution supporting Apple Pay and Google Pay via ixopay.',
    highlights: [
      'Built Apple Pay and Google Pay integrations using native modules (Swift for iOS, Kotlin for Android) connected to ixopay.',
      'Created React Native bridges for seamless communication between the app and native payment modules.',
      'Designed and implemented immediate authorization capture logic to prevent failed transactions and improve revenue assurance.',
      'Fixed critical payment engine bugs and optimized performance for subscription and one-time rental flows.',
      'Collaborated with backend and QA to validate end-to-end payment flows and maintain compliance requirements.',
    ],
  },

  {
    id: 'diamond',
    num: '14',
    name: 'Diamond Foundry',
    role: 'Full-Stack Developer · Vuedata Technologies',
    categories: ['E-Commerce'],
    tech: 'PHP · Laravel · MySQL · React.js · Next.js · Shopify · REST APIs',
    description:
      'Built a B2B diamond sales platform for Diamond Foundry — a luxury lab-grown diamond brand — with a Laravel/PHP backend, React/Next.js frontend, and Shopify integration for storefront management.',
    highlights: [
      'Engineered the full B2B diamond sales application using Laravel, PHP, MySQL, and React (Next.js).',
      'Integrated Shopify alongside the custom backend for storefront and inventory management.',
      'Built a responsive product catalogue, pricing engine, cart, and order management flow.',
      'Implemented REST APIs for real-time inventory, pricing, and order tracking.',
    ],
  },

  {
    id: 'relieffactor',
    num: '15',
    name: 'Relief Factor',
    role: 'Full-Stack Developer · Vuedata Technologies',
    categories: ['E-Commerce'],
    tech: 'Vue.js · Vuestorefront · Magento 2 · PHP · MySQL · REST APIs · Python · Selenium · Flask · jQuery · Google Analytics',
    description:
      'Built a headless Vue.js storefront for Relief Factor — a 10-year-old, 100% drug-free health supplement brand serving 1M+ customers — with Vuestorefront on the frontend and Magento 2 as the e-commerce backend.',
    highlights: [
      'Delivered a headless Vuestorefront (Vue.js) experience consuming Magento 2 REST APIs, covering the full supplement product catalogue (Relief Factor, Think Factor, Zen Factor, Go Factor, Z Factor).',
      'Led Magento 1 to Magento 2 migration for a business-critical platform serving 1M+ customers.',
      'Implemented product search, filtering, subscription flows, and checkout with payment integrations.',
      'Built Python web crawlers with Flask and Selenium for automated product and ingredient data extraction.',
      'Achieved 20% performance improvement via Python threading for large-scale data pipelines.',
      'Integrated Google Analytics and sales tracking across the storefront.',
    ],
    link: 'https://www.relieffactor.com',
  },

  {
    id: 'ingredientsonline',
    num: '16',
    name: 'Ingredients Online',
    role: 'Full-Stack Developer · Vuedata Technologies',
    categories: ['E-Commerce'],
    tech: 'Vue.js · Vuestorefront · Magento 2 · PHP · MySQL · REST APIs · jQuery · HTML5 · CSS3 · Google Analytics · Salesforce · HubSpot',
    description:
      'Built a headless Vue.js B2B marketplace for Ingredients Online — a Magento-powered platform connecting buyers and sellers of bulk wholesale ingredients for the dietary supplement, food & beverage, and cosmetics industries.',
    highlights: [
      'Delivered a headless Vuestorefront (Vue.js) experience on top of Magento 2 for a B2B marketplace with 50,000+ verified users and 150,000+ monthly visits.',
      'Built real-time U.S. inventory tracking across multiple warehouse locations with restock lead time display.',
      'Implemented tiered pricing engine, instant QC documentation downloads (spec sheets, allergen statements, certificates), and free sample request flows.',
      'Integrated Salesforce and HubSpot for buyer/seller CRM and lead tracking.',
      'Supported 200,000+ online orders on the platform; highest single order value of $550,000.',
    ],
    link: 'https://www.ingredientsonline.com',
  },

  {
    id: 'magento-returns',
    num: '17',
    name: 'Magento Returns App',
    role: 'Team Lead · Vuedata Technologies',
    categories: ['E-Commerce'],
    tech: 'React Native · Redux · Node.js · Magento API · Bitrise · Android · Kotlin',
    description:
      'Led a team of 6 to build a hybrid mobile return processing app for Magento — integrated with e-commerce infrastructure for streamlined returns management with a custom Android library shipped to Play Store.',
    highlights: [
      'Led a team of 6 engineers end-to-end from spec to Play Store deployment.',
      'Created a custom Android library in Kotlin, integrated it with React Native via .aar file.',
      'Built CI/CD using Bitrise for automated deployments across Android and React Native.',
    ],
  },

  // ── SOCIAL MEDIA ──────────────────────────────────────────────────

  {
    id: 'blackbook',
    num: '18',
    name: 'Black Book',
    role: 'Lead Mobile Engineer · Remote (via Proxify)',
    categories: ['Social Media'],
    tech: 'React Native · TypeScript · Expo · EAS · Algolia · GCP · Firebase · Redux Toolkit · Node.js',
    description:
      'Took ownership of a broken React Native codebase mid-migration, stabilized the platform, delivered the first fully functional Android app from scratch, and shipped premium social features — production-ready in 3 months.',
    highlights: [
      'Rescued a broken JS→TypeScript migration; restructured and stabilized the entire codebase for maintainability.',
      'Configured Android builds from scratch — delivered the team\'s first ever fully functional Android app.',
      'Set up Expo EAS build and OTA update pipelines for consistent cross-platform releases.',
      'Built premium features: social logins/auth flows, Algolia-powered search, and GCP serverless backend enhancements.',
      'Provided technical leadership: defined workflows, cleaned up architecture, ensured sustainable development path.',
    ],
  },

  // ── WEB ───────────────────────────────────────────────────────────

  {
    id: 'portfolio',
    num: '20',
    name: 'This Portfolio + ZAM AI',
    role: 'Personal Project · mazhar.pages.dev',
    categories: ['AI', 'Web'],
    tech: 'React · TypeScript · Tailwind CSS · Vite · Framer Motion · WebGL · Groq (Llama 3.3 70B) · Cloudflare Workers · Cloudflare Pages · RAG · Prompt Engineering · Web Speech API · i18n',
    description:
      'Designed and built this entire portfolio — and ZAM, the AI chat built into it. ZAM (MAZ reversed) responds as Maz himself using a RAG-style in-context system, streaming responses from Groq\'s Llama 3.3 70B, secured behind a Cloudflare Worker proxy.',
    highlights: [
      'Engineered ZAM: RAG-style in-context AI — full profile as system prompt + dynamic few-shot tag scoring — 80% payload reduction vs. static example sets.',
      'Cloudflare Worker proxy keeps the Groq API key server-side; frontend stays fully static with zero backend costs.',
      'Voice input via Web Speech API with real-time transcription — no paid STT provider needed.',
      '5-language support (EN, AR, TA, FR, DE) — ZAM auto-responds in the visitor\'s interface language.',
      'Keyword fallback engine ensures the AI experience survives even without an API key.',
      'WebGL globe (cobe), 3D holographic card tilt effects, Framer Motion animations, and particle canvas — all built custom.',
    ],
    link: 'https://mazhar.pages.dev',
  },

  // ── LOYALTY ───────────────────────────────────────────────────────

  {
    id: 'saravana',
    num: '19',
    name: 'Saravana Store',
    role: 'Mobile Developer · Chennai',
    categories: ['Loyalty', 'E-Commerce'],
    tech: 'React Native · Node.js · MySQL · REST APIs · Firebase',
    description:
      'Built a loyalty program mobile app for Saravana Store — a large retail chain in Chennai — allowing customers to collect and redeem points across multiple store locations.',
    highlights: [
      'Developed loyalty rewards system with multi-store point collection and redemption.',
      'Built customer profile and transaction history screens.',
      'Integrated push notifications for offers and reward milestones via Firebase.',
    ],
  },
];
