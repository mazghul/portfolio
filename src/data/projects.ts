export type Category =
  | 'All'
  | 'White Label'
  | 'Healthcare'
  | 'E-Commerce'
  | 'Social Media'
  | 'OTT / Media'
  | 'FinTech'
  | 'Fitness'
  | 'Loyalty';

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
  'White Label',
  'Fitness',
  'Healthcare',
  'OTT / Media',
  'E-Commerce',
  'Loyalty',
  'FinTech',
  'Social Media',
];

export const CATEGORY_COLOR: Record<Exclude<Category, 'All'>, string> = {
  'White Label': '#22D3EE',
  Healthcare: '#34D399',
  Fitness: '#F472B6',
  'OTT / Media': '#A78BFA',
  'E-Commerce': '#FB923C',
  Loyalty: '#FCD34D',
  FinTech: '#60A5FA',
  'Social Media': '#FBBF24',
};

export const PROJECTS: Project[] = [
  // ── WHITE LABEL + FITNESS ──────────────────────────────────────
  {
    id: 'fuze',
    num: '01',
    name: 'White Label Apps — Fuze',
    role: 'Tech Lead · Fuze Holdings, Dubai',
    categories: ['White Label', 'Fitness'],
    tech: 'React Native · Expo · GraphQL · TypeScript · AWS · EAS · Adapty · Customer.io · Next.js',
    description:
      'Led a team of 10+ engineers to build a suite of white label fitness and golf apps from a single modular codebase — each independently branded, deployed, and maintained.',
    highlights: [
      'Architected a scalable white label foundation using Expo Managed for rapid multi-app rollout.',
      'Designed AWS Microservices backend with shared GraphQL APIs across all apps.',
      'Set up EAS CI/CD pipelines with OTA updates across 6+ live apps simultaneously.',
      'Integrated Adapty for subscription management and Customer.io for push/email automation.',
      'Actively contributed hands-on to key features while leading Scrum-based agile execution.',
    ],
    apps: [
      { name: 'GetItDone' },
      { name: 'GetItDone.fitness' },
      { name: 'Grogol App', url: 'https://grogol.app' },
      { name: 'Confusion Official', url: 'https://confusion-official.com' },
      { name: 'Ultra Elevate Pro Shop' },
      { name: 'Moon Mind' },
    ],
  },

  // ── HEALTHCARE + FITNESS ───────────────────────────────────────
  {
    id: 'carbon',
    num: '02',
    name: 'Carbon Health',
    role: 'Lead Software Engineer · USA (Remote Contract)',
    categories: ['Healthcare', 'Fitness'],
    tech: 'React Native · Node.js · TypeScript · AWS Lambda · DynamoDB · SQLite · Kotlin · Detox · Jest',
    description:
      'Enhanced Carbon Health patient and provider apps with an RPM (Remote Patient Monitoring) platform — integrating IoT devices, building Node.js APIs, and implementing healthcare billing codes that increased revenue by 20%.',
    highlights: [
      'Integrated multiple IoT devices and rebranded the Carbon RPM app post-Alertive acquisition.',
      'Built REST APIs for mobile and web portal using Node.js.',
      'Implemented CCM codes for Chronic Care Management, increasing revenue by 20%.',
      'Enhanced SQLite for offline data reliability; authored comprehensive unit & integration tests.',
    ],
  },
  {
    id: 'magnolia',
    num: '03',
    name: 'Magnolia Point',
    role: 'Mobile Development · USA (Freelance)',
    categories: ['Healthcare', 'Fitness'],
    tech: 'React Native · Expo · GraphQL · Node.js · TypeScript · Jest · Cognito · Sentry · Redux Toolkit',
    description:
      'Built a health tracker mobile app from scratch — converting Adobe XD designs into 10+ screens with wizard onboarding, GraphQL services, AWS Cognito auth, and push notifications. First TestFlight in 2 months.',
    highlights: [
      'Single-handedly converted Adobe XD designs into a fully functional React Native app.',
      'Created an intuitive wizard-style welcome module for health tracker setup.',
      'Implemented AWS Cognito for authentication and local + remote push notifications.',
      'Released first TestFlight with 10+ screens independently within 2 months.',
    ],
  },

  // ── FITNESS ────────────────────────────────────────────────────
  {
    id: 'neou',
    num: '04',
    name: 'Neou Fitness',
    role: 'Mobile Development · Vuedata Technologies',
    categories: ['Fitness', 'OTT / Media'],
    tech: 'React Native · Redux Toolkit · Node.js · MongoDB · Agora · Bitrise · Fastlane · Firebase',
    description:
      'Built a React Native OTT fitness app from Figma to production — live video conferencing via Agora, large-list optimisation, and a full Fastlane/Bitrise CI/CD pipeline. Launched before timeline.',
    highlights: [
      'Developed the full app from Figma designs and deployed on iOS and Android stores.',
      'Implemented live video conferencing using Agora SDK.',
      'Applied OTT experience for smooth video playback and large-list rendering.',
      'Established CI/CD pipeline using Fastlane and Bitrise.',
    ],
    link: 'https://neoufitness.com/app/',
  },

  // ── OTT / MEDIA ───────────────────────────────────────────────
  {
    id: 'tentkotta',
    num: '05',
    name: 'Tentkotta OTT',
    role: 'Mobile Development · Vuedata Technologies',
    categories: ['OTT / Media'],
    tech: 'Android · Node.js · PHP (Kohana) · MySQL · Amazon SNS · Firebase · ExoPlayer · Stripe · PayPal',
    description:
      'Product owner for Tentkotta Android OTT platform — mobile, Android TV, Amazon Fire Stick, Kindle, and Lyca STB. Led player migration to ExoPlayer, integrated Stripe & PayPal, and managed the Lyca/SunNXT partnership.',
    highlights: [
      'Revamped the entire application from scratch to Play Store deployment.',
      'Migrated player to ExoPlayer, reducing buffer time and improving quality selection.',
      'Integrated PayPal and Stripe as payment methods.',
      'Led Lyca and SunNXT integration, managing cross-platform user access roles.',
    ],
    link: 'https://www.tentkotta.com/',
  },

  // ── FINTECH ────────────────────────────────────────────────────
  {
    id: 'ads',
    num: '06',
    name: 'ADS Securities',
    role: 'Lead Mobile Engineer · Remote (via Turing)',
    categories: ['FinTech'],
    tech: 'React Native · Expo · WebSockets · TypeScript · RXJS · Jest · Cognito · EAS · Sentry',
    description:
      'Delivered a full Cash Equities feature from scratch inside the existing trading app — Home, Search, Products, Accounts, and live Trading — with 95% test coverage in under 3 months.',
    highlights: [
      'Delivered Cash Equities MVP from base within 3 months covering 5 core screens.',
      'Integrated REST and WebSocket APIs for real-time trading data with efficient caching.',
      'Maintained 95% test coverage with unit and integration tests.',
      'Managed CI/CD via Expo EAS with OTA updates for rapid deployments.',
    ],
  },

  // ── WHITE LABEL ────────────────────────────────────────────────
  {
    id: 'cardio',
    num: '07',
    name: 'Carde.io',
    role: 'Tech Lead Engineer · Remote (via Turing)',
    categories: ['White Label'],
    tech: 'React Native · Expo · GraphQL · Node.js · TypeScript · Stripe · Cognito · Jest',
    description:
      'White label TCG event management app — score creation, management, and reporting across multiple branded clients from a single codebase. Implemented Stripe subscriptions and App Store purchases.',
    highlights: [
      'Architected multi-app rollout from a single codebase with extensive customisation.',
      'Implemented Stripe subscriptions and one-time App Store purchases for premium features.',
      'Drove CI/CD with Expo EAS and owned the full lifecycle from POC to launch.',
    ],
  },
  {
    id: 'corsica',
    num: '08',
    name: 'Corsica Ferries',
    role: 'Mobile Development · France (Remote via Proxify)',
    categories: ['White Label'],
    tech: 'React Native · Expo · TypeScript · RTK Query · Kotlin · Swift · SALTO SDK · Sentry · EAS',
    description:
      'Joined when the team was completely blocked by legacy code. Took full ownership — migrated the codebase, built a native Bluetooth SDK bridge, and shipped a fully revamped app in 4 months with 60% performance gain.',
    highlights: [
      'Migrated the entire app from JavaScript to TypeScript.',
      'Built a Native Module Bridge (Kotlin/Swift) for SALTO Bluetooth SDK to open ship doors via mobile.',
      'Delivered booking, check-in, boarding plans, and authentication in 4 months.',
      'Improved app performance by 60%; earned direct recognition from the CEO.',
    ],
  },

  // ── E-COMMERCE ────────────────────────────────────────────────
  {
    id: 'grover',
    num: '09',
    name: 'Grover',
    role: 'Mobile Development',
    categories: ['E-Commerce'],
    tech: 'React Native · TypeScript · Redux Toolkit · Node.js · REST APIs',
    description:
      'Worked on Grover — a consumer electronics rental platform — building core mobile features for product browsing, subscription rental flows, and account management.',
    highlights: [
      'Built and enhanced product browsing and rental subscription flows.',
      'Integrated REST APIs with efficient caching strategies for seamless UX.',
      'Contributed to Redux state architecture and shared component library.',
    ],
  },
  {
    id: 'diamond',
    num: '10',
    name: 'Diamond Foundry',
    role: 'Mobile / Web Development',
    categories: ['E-Commerce'],
    tech: 'React Native · TypeScript · Node.js · REST APIs · Stripe',
    description:
      'Built e-commerce features for Diamond Foundry — a luxury lab-grown diamond brand — covering product discovery, cart, and checkout flows with Stripe payment integration.',
    highlights: [
      'Implemented product catalogue, cart, and Stripe-powered checkout.',
      'Built responsive, performance-optimised shopping flows.',
      'Integrated REST APIs for real-time inventory and order management.',
    ],
  },
  {
    id: 'reallyfactor',
    num: '11',
    name: 'Really Factor',
    role: 'Mobile / Web Development',
    categories: ['E-Commerce'],
    tech: 'React Native · Magento · Node.js · MySQL · REST APIs',
    description:
      'Developed mobile and web e-commerce features for Really Factor using Magento — product listing, search, filtering, cart, and order management integrated with the existing Magento store.',
    highlights: [
      'Built a headless mobile experience on top of Magento APIs.',
      'Implemented product search, filtering, cart, and order management.',
      'Optimised API response caching for fast browsing performance.',
    ],
  },
  {
    id: 'magento-returns',
    num: '12',
    name: 'Magento Returns App',
    role: 'Mobile Development · Vuedata Technologies',
    categories: ['E-Commerce'],
    tech: 'React Native · Redux · Node.js · Magento API · Bitrise · Android',
    description:
      'Led a team of 6 to create a hybrid mobile return processing app for Magento — integrated with e-commerce infrastructure for streamlined returns management. Built custom Android library and deployed to Play Store.',
    highlights: [
      'Led a team of 6 engineers end-to-end for the return processing app.',
      'Created a custom Android library, integrated it with React Native, deployed to Play Store.',
      'Built CI/CD using Bitrise for automated deployments.',
    ],
  },

  // ── LOYALTY ───────────────────────────────────────────────────
  {
    id: 'saraah',
    num: '13',
    name: 'Saraah Shoes',
    role: 'Mobile Development · Chennai',
    categories: ['Loyalty', 'E-Commerce'],
    tech: 'React Native · Node.js · MySQL · REST APIs · Firebase',
    description:
      'Built a loyalty and shopping app for Saraah Shoes — a Chennai-based footwear brand — enabling customers to earn loyalty points, browse the catalogue, and redeem rewards in-store and online.',
    highlights: [
      'Built loyalty points system with earn, track, and redeem flows.',
      'Developed product catalogue and shopping features.',
      'Integrated Firebase for push notifications and real-time updates.',
    ],
  },
  {
    id: 'saravana',
    num: '14',
    name: 'Saravana Store',
    role: 'Mobile Development · Chennai',
    categories: ['Loyalty', 'E-Commerce'],
    tech: 'React Native · Node.js · MySQL · REST APIs · Firebase',
    description:
      'Built a loyalty program mobile app for Saravana Store — a large retail chain in Chennai — allowing customers to collect and redeem points across multiple store locations.',
    highlights: [
      'Developed loyalty rewards system with multi-store point collection and redemption.',
      'Built customer profile and transaction history screens.',
      'Integrated push notifications for offers and reward milestones.',
    ],
  },

  // ── SOCIAL MEDIA ──────────────────────────────────────────────
  {
    id: 'blackbook',
    num: '15',
    name: 'Black Book',
    role: 'Mobile Development',
    categories: ['Social Media'],
    tech: 'React Native · TypeScript · Node.js · MongoDB · Firebase · Redux Toolkit',
    description:
      'Built a social networking mobile application — user profiles, feeds, messaging, and content discovery with a focus on performance and real-time interactions via Firebase.',
    highlights: [
      'Developed social feed, user profiles, and content discovery features.',
      'Integrated Firebase for real-time messaging and push notifications.',
      'Implemented Redux Toolkit for scalable state management across the platform.',
    ],
  },
];
