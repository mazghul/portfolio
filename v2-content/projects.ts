/**
 * projects.ts — the shorter project entries for the new site (v2).
 *
 * Case studies (Fuze, Carbon Health, Corsica Ferries, ADS) live in `case-studies/`.
 * This file holds the shorter entries: freelance work, earlier client projects
 * from Vuedata, and side projects for the Lab.
 *
 * Descriptions are taken from the resume and rewritten in first person only.
 * No numbers or details beyond the resume. Freelance projects stay undated.
 */

// ─── Types ────────────────────────────────────────────────────────────────

export type ProjectKind = 'freelance' | 'client' | 'lab';

export type ImageStatus = 'needed' | 'have';

export interface ImageSlot {
  /** Planned path under `public/`. See assets-checklist.md for naming. */
  src: string;
  /** Draft alt text. Update it once the real image exists. */
  alt: string;
  status: ImageStatus;
  /**
   * Client work: only public App Store or Play Store screenshots,
   * unless Maz confirms permission. See assets-checklist.md.
   */
  needsPermission: boolean;
}

export interface ProjectEntry {
  slug: string;
  name: string;
  kind: ProjectKind;
  /** Short line under the name, e.g. "Freelance · B2B SaaS · Germany". */
  context: string;
  /** One or two plain sentences, first person. */
  description: string;
  tags: string[];
  image: ImageSlot;
  /** `id` of the matching entry in profile.ts, so facts stay in one place. */
  profileRef: string;
  /** Public link, only once Maz confirms it should be shown. */
  link?: string;
  /** Set where the resume gives a year. Freelance work stays undated. */
  year?: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────

const card = (slug: string, alt: string, needsPermission: boolean): ImageSlot => ({
  src: `/media/${slug}/card.webp`,
  alt,
  status: 'needed',
  needsPermission,
});

// ─── Freelance ────────────────────────────────────────────────────────────

export const freelanceProjects: ProjectEntry[] = [
  {
    slug: 'lemontaps',
    name: 'Lemontaps',
    kind: 'freelance',
    context: 'Freelance · B2B SaaS · Germany',
    description:
      'I built most of the mobile app that sales teams use at trade shows to capture leads, with business card and badge scanning, an offline mode that syncs later, voice notes, AI contact enrichment and contact export to Salesforce and other CRMs. I also added single sign-on from the app into the web platform.',
    tags: ['B2B SaaS', 'React Native', 'Expo', 'TypeScript', 'Salesforce', 'Offline'],
    image: card('lemontaps', 'Lemontaps app scanning a business card at a trade show', true),
    profileRef: 'lemontaps',
  },
  {
    slug: 'grover',
    name: 'Grover',
    kind: 'freelance',
    context: 'Freelance · E-commerce · Germany',
    description:
      "I replaced the web checkout with native Apple Pay and Google Pay on Europe's largest tech rental platform.",
    tags: ['E-commerce', 'Payments', 'React Native', 'Swift', 'Kotlin'],
    image: card('grover', 'Grover app checkout with Apple Pay', true),
    profileRef: 'grover',
  },
  {
    slug: 'blackbook',
    name: 'BlackBook',
    kind: 'freelance',
    context: 'Freelance · Social · UK',
    description:
      'I took over a broken codebase in the middle of a migration and delivered the first working Android build. I added social login, Algolia search and over-the-air updates, and the app was live within three months.',
    tags: ['Social', 'React Native', 'Expo', 'EAS', 'Algolia'],
    image: card('blackbook', 'BlackBook app home and search screens', true),
    profileRef: 'blackbook',
  },
  {
    slug: 'carde-io',
    name: 'Carde.io',
    kind: 'freelance',
    context: 'Freelance · Gaming · USA',
    description:
      'I was tech lead for a white-label tournament app used by card game publishers, released as Kryptik and MetaZoo from a single codebase. It covers events, tickets, decks, rankings and Stripe ticket sales.',
    tags: ['Gaming', 'White-label', 'React Native', 'Expo', 'Stripe'],
    image: card('carde-io', 'Kryptik and MetaZoo apps side by side, built from one codebase', true),
    profileRef: 'carde-io',
  },
  {
    slug: 'healaz',
    name: 'HealAZ',
    kind: 'freelance',
    context: 'Freelance · Healthcare · USA',
    description:
      'As the sole developer, I took the app from design files to its first TestFlight release in two months. It has medication tracking, Apple Health and Health Connect, and an AWS backend set up in Terraform.',
    tags: ['Healthcare', 'React Native', 'Expo', 'AWS Amplify', 'Terraform'],
    image: card('healaz', 'HealAZ app medication tracking screen', true),
    profileRef: 'healaz',
  },
  {
    slug: 'theracentric',
    name: 'TheraCentric',
    kind: 'freelance',
    context: 'Freelance via Ventrk · Physical therapy · USA',
    description:
      "I built the Kotlin workout engine behind the app's guided exercise sessions, with timers, supersets, audio cues and video tips. I published it as a private Android package and connected it to React Native.",
    tags: ['Healthcare', 'Kotlin', 'Android', 'React Native', 'Native modules'],
    image: card('theracentric', 'TheraCentric guided exercise session with timer', true),
    profileRef: 'theracentric',
  },
];

// ─── Earlier client projects (Vuedata Technologies, 2016 – 2021) ──────────

export const clientProjects: ProjectEntry[] = [
  {
    slug: 'tentkotta',
    name: 'Tentkotta',
    kind: 'client',
    context: 'Vuedata Technologies · Streaming',
    description:
      'I was the sole Android developer for Tentkotta, a streaming service on phones, Android TV, Fire Stick, Kindle and Lyca set-top boxes. I moved playback to ExoPlayer, added continue watching, PayPal and Stripe, push notifications and partner logins for Lyca and SunNXT, and built the Node.js APIs and customer support portal behind it.',
    tags: ['Streaming', 'Android', 'Android TV', 'ExoPlayer', 'Node.js'],
    image: card('tentkotta', 'Tentkotta on an Android TV home screen', true),
    profileRef: 'vuedata',
  },
  {
    slug: 'ingredients-online',
    name: 'Ingredients Online',
    kind: 'client',
    context: 'Vuedata Technologies · B2B marketplace',
    description:
      'I was lead developer on this B2B marketplace built on Vue Storefront and Magento 2, with warehouse-level stock, tiered pricing, and Salesforce and HubSpot integration for buyer leads. I also built its Node.js shipping and search APIs.',
    tags: ['E-commerce', 'B2B', 'Vue Storefront', 'Magento 2', 'Salesforce', 'HubSpot'],
    image: card('ingredients-online', 'Ingredients Online product page with tiered pricing', true),
    profileRef: 'vuedata',
  },
  {
    slug: 'relief-factor',
    name: 'Relief Factor',
    kind: 'client',
    context: 'Vuedata Technologies · E-commerce',
    // TODO (Maz): the resume says "Led a team of six on a React Native returns app for
    // Relief Factor, and built the custom Android library inside an app we shipped to the
    // Play Store". Confirm whether the Android library was part of the Relief Factor app.
    description: 'I led a team of six on a React Native returns app for Relief Factor.',
    tags: ['E-commerce', 'React Native', 'Team lead'],
    image: card('relief-factor', 'Relief Factor returns app', true),
    profileRef: 'vuedata',
  },
  {
    slug: 'diamond-foundry',
    name: 'Diamond Foundry',
    kind: 'client',
    context: 'Vuedata Technologies · B2B ordering',
    description:
      'I built a B2B ordering portal for Diamond Foundry in Laravel and React with ShipStation shipping, and a Magento integration service using Docker and RabbitMQ.',
    tags: ['E-commerce', 'B2B', 'Laravel', 'React', 'RabbitMQ', 'Docker'],
    image: card('diamond-foundry', 'Diamond Foundry B2B ordering portal', true),
    profileRef: 'vuedata',
  },
  {
    slug: 'neou',
    name: 'NEOU Fitness',
    kind: 'client',
    context: 'Vuedata Technologies · Fitness',
    description: 'I added live video classes to the NEOU Fitness app using Agora.',
    tags: ['Fitness', 'Live video', 'Agora', 'React Native'],
    image: card('neou', 'NEOU Fitness live class screen', true),
    profileRef: 'vuedata',
  },
];

// ─── Lab: side projects ───────────────────────────────────────────────────

export const labProjects: ProjectEntry[] = [
  {
    slug: 'keepsift',
    name: 'KeepSift',
    kind: 'lab',
    context: 'Side project · iOS',
    description:
      "Instead of paying a monthly subscription for a phone cleaner app, I built my own in Swift and SwiftUI. It finds and compresses the biggest videos, groups similar shots, turns Live Photos into stills and has a quick review queue, and everything runs on the phone, so no photo ever leaves it.",
    tags: ['iOS', 'Swift', 'SwiftUI', 'On-device', 'Privacy'],
    image: { src: '/media/keepsift/card.webp', alt: 'KeepSift review queue on iPhone', status: 'needed', needsPermission: false },
    profileRef: 'keepsift',
  },
  {
    slug: 'zam',
    name: 'ZAM',
    kind: 'lab',
    context: 'Side project · AI',
    // TODO (Maz): the resume says ZAM answers "in five languages"; the website plan says it
    // answers in any language. Confirm which to say before adding languages to this line.
    description:
      'ZAM is MAZ spelled backwards. It is an AI version of me that answers questions about my work by voice or text, running on Llama 3.3 through Groq.',
    tags: ['AI', 'LLM', 'Llama 3.3', 'Groq', 'Voice'],
    image: { src: '/media/zam/card.webp', alt: 'ZAM chat answering a question about my work', status: 'needed', needsPermission: false },
    profileRef: 'zam',
  },
  {
    slug: 'bus-tracker',
    name: 'Bus tracker',
    kind: 'lab',
    context: 'College project · Android',
    description:
      "In college nobody knew when the bus would arrive, so I taught myself Android and built an app that used the driver's phone as a GPS tracker to show every college bus live on a map. That app is how I got into software.",
    tags: ['Android', 'GPS', 'Maps', 'First app'],
    image: { src: '/media/bus-tracker/card.webp', alt: 'The 2014 bus tracker showing college buses on a map', status: 'needed', needsPermission: false },
    profileRef: 'bus-tracker',
    year: 2014,
  },
];

export const allProjects: ProjectEntry[] = [...freelanceProjects, ...clientProjects, ...labProjects];
