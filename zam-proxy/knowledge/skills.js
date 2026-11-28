/**
 * ZAM knowledge: skills inventory with levels.
 *
 * Why this exists: ZAM must never say "Maz hasn't worked with X" just because
 * X is missing from the resume. Each skill has a level, and ZAM answers by
 * level. A skill that is not in this list is "not in my notes yet": ZAM says
 * so, offers to pass the question on, and logs it for Maz.
 *
 * Levels (strongest first):
 *   production   used in shipped production work
 *   worked       used on real projects, but not a core skill
 *   leads        his team uses it in production under his leadership; he owns
 *                the decisions, reviews and priorities around it; not hands-on
 *   familiar     some hands-on exposure, not recent
 *   understands  knows what it is, how it works, when to use it and the
 *                trade-offs; can make the architecture call and direct a team
 *                using it; has not done it hands-on
 *   none         explicitly not (the only level that allows a plain "no").
 *                Only Maz adds these.
 *
 * Fields:
 *   name      display name
 *   aliases   extra lowercase words that should match (name is matched too)
 *   level     one of the levels above
 *   where     where he used it (short)
 *   adjacent  related hands-on experience, mentioned when the level is below production
 *   notes     nuance ZAM should keep
 *   needsConfirmation  true = Maz still has to confirm the level/notes (see README)
 *
 * Source: resume.html technologies and skills, plus NOTES.md ("Skills beyond
 * the resume"). Add skills freely; keep entries short, every line is tokens.
 */

export const LEVELS = ['production', 'worked', 'leads', 'familiar', 'understands', 'none'];

export const LEVEL_MEANING = {
  production: 'used in shipped production work',
  worked: 'used on real projects, not a core skill',
  leads: 'his team runs it in production under him; he owns the decisions, reviews and priorities; not hands-on himself',
  familiar: 'some hands-on exposure, not recent',
  understands: 'knows how it works, when to use it and the trade-offs, can make the call and lead a team on it; not hands-on',
  none: 'explicitly no experience',
};

/**
 * What the prompt shows for each level. Plain words only: the model tends to
 * copy whatever label it sees, and level ids like "leads" read as jargon.
 */
export const LEVEL_PLAIN = {
  production: 'hands-on in shipped production work',
  worked: 'used on real projects, not a core skill',
  leads: 'my team runs it in production; I own the decisions; NOT my own hands-on work',
  familiar: 'only small projects, not recent',
  understands: 'I know it well and can lead a team on it; not hands-on',
  none: 'no experience',
};

export const SKILLS = [
  // ── Mobile ────────────────────────────────────────────────────────────────
  { name: 'React Native', aliases: ['rn'], level: 'production', where: 'Fuze, ADSS, Corsica Ferries, Carbon Health, Relief Factor, HealAZ, freelance apps' },
  { name: 'Expo', level: 'production', where: 'Fuze, ADSS, HealAZ, BlackBook, Carde.io, Lemontaps' },
  { name: 'EAS and OTA updates', aliases: ['eas', 'ota', 'over-the-air', 'expo updates', 'codepush'], level: 'production', where: 'Fuze, ADSS, Corsica Ferries, BlackBook' },
  { name: 'TypeScript', aliases: ['ts'], level: 'production', where: 'Fuze, ADSS, Corsica Ferries, Carbon Health backend, freelance' },
  { name: 'JavaScript', aliases: ['js', 'es6'], level: 'production', where: 'across web, mobile and Node.js work' },
  { name: 'Kotlin', level: 'production', where: 'Carbon Health Android patient app, Corsica Ferries native modules, TheraCentric workout engine' },
  { name: 'Swift', level: 'production', where: 'Corsica Ferries native modules, Grover Apple Pay, KeepSift' },
  { name: 'SwiftUI', level: 'worked', where: 'KeepSift (his own iOS app)' },
  { name: 'Java', level: 'production', where: 'Android apps at Vuedata (Tentkotta and client apps)' },
  { name: 'Android (native)', aliases: ['android', 'android sdk', 'jetpack'], level: 'production', where: 'Tentkotta, Carbon Health patient app, TheraCentric' },
  { name: 'Android TV and Fire TV', aliases: ['android tv', 'fire tv', 'fire stick', 'smart tv'], level: 'production', where: 'Tentkotta' },
  { name: 'iOS', aliases: ['iphone', 'testflight', 'app store'], level: 'production', where: 'every React Native app he shipped, native Swift modules' },
  { name: 'Native modules', aliases: ['native module', 'native bridge', 'turbo modules'], level: 'production', where: 'Corsica Ferries Bluetooth, TheraCentric, Relief Factor Android library' },
  { name: 'Bluetooth LE', aliases: ['ble', 'bluetooth'], level: 'production', where: 'Carbon Health medical devices, Corsica Ferries cabin doors' },
  { name: 'ExoPlayer', aliases: ['video streaming', 'media3'], level: 'production', where: 'Tentkotta' },
  { name: 'Redux and Redux Toolkit', aliases: ['redux', 'redux toolkit', 'rtk', 'rtk query'], level: 'production', where: 'Corsica Ferries, Carde.io, Vuedata' },
  { name: 'Redux-Saga', aliases: ['redux saga', 'redux-saga', 'sagas', 'saga'], level: 'production', where: 'React Native apps before Redux Toolkit became the standard (confirmed by Maz)' },
  { name: 'TanStack Query / React Query', aliases: ['react query', 'tanstack', 'tanstack query'], level: 'production', where: 'Fuze, Carde.io' },
  { name: 'Tamagui', level: 'production', where: 'Fuze' },

  // ── Web ───────────────────────────────────────────────────────────────────
  { name: 'React', aliases: ['react.js', 'reactjs'], level: 'production', where: 'Fuze creator web platform, Diamond Foundry portal, this portfolio' },
  { name: 'Next.js', aliases: ['nextjs', 'next'], level: 'production', where: 'Fuze creator web platform, Diamond Foundry portal' },
  { name: 'Vite', level: 'production', where: 'Fuze, this portfolio' },
  { name: 'PWA', aliases: ['progressive web app'], level: 'production', where: 'Fuze creator web platform (in progress)' },
  { name: 'Turborepo and monorepos', aliases: ['turborepo', 'monorepo', 'nx'], level: 'production', where: 'Fuze' },
  { name: 'Storybook and design systems', aliases: ['storybook', 'design system', 'design systems'], level: 'production', where: 'Fuze' },
  { name: 'Tailwind CSS', aliases: ['tailwind'], level: 'production', where: 'ADSS, this portfolio' },
  { name: 'Vue.js and Vue Storefront', aliases: ['vue', 'vue.js', 'vuejs', 'vue storefront', 'nuxt'], level: 'production', where: 'Ingredients Online, Relief Factor' },
  { name: 'Magento 2', aliases: ['magento'], level: 'production', where: 'Ingredients Online, Relief Factor migration, Diamond Foundry integration' },
  { name: 'Shopify', level: 'worked', where: 'Diamond Foundry B2B portal' },
  { name: 'WordPress', aliases: ['wordpress', 'wp', 'woocommerce'], level: 'worked', needsConfirmation: true, notes: 'used on real projects; details not written down yet' },

  // ── Backend and cloud ─────────────────────────────────────────────────────
  { name: 'Node.js', aliases: ['node', 'nodejs', 'express'], level: 'production', where: 'Fuze, Carbon Health services, Tentkotta APIs, Ingredients Online APIs' },
  { name: 'GraphQL', aliases: ['appsync', 'apollo'], level: 'production', where: 'Fuze, HealAZ (AppSync)' },
  { name: 'REST APIs', aliases: ['rest', 'api design'], level: 'production', where: 'most backend work' },
  { name: 'WebSockets', aliases: ['websocket', 'socket.io', 'real-time', 'realtime'], level: 'production', where: 'ADSS live prices, PubNub/Firebase live updates at Carbon Health' },
  { name: 'RxJS', level: 'production', where: 'ADSS' },
  { name: 'AWS', aliases: ['amazon web services'], level: 'production', where: 'Fuze microservices, Carbon Health (nine serverless services), HealAZ' },
  { name: 'AWS Lambda and serverless', aliases: ['lambda', 'serverless'], level: 'production', where: 'Carbon Health, Fuze' },
  { name: 'AWS messaging: EventBridge, SQS, SNS, Kinesis', aliases: ['eventbridge', 'sqs', 'sns', 'kinesis', 'event-driven', 'queues'], level: 'production', where: 'Carbon Health' },
  { name: 'DynamoDB', level: 'production', where: 'Carbon Health' },
  { name: 'Cognito, Amplify', aliases: ['cognito', 'amplify'], level: 'production', where: 'Carbon Health, ADSS, HealAZ' },
  { name: 'Microservices', aliases: ['microservice', 'micro-services'], level: 'production', where: 'Fuze AWS microservices, Carbon Health services' },
  { name: 'Terraform', aliases: ['infrastructure as code', 'iac'], level: 'production', where: 'Carbon Health, HealAZ' },
  { name: 'Docker', aliases: ['containers', 'container'], level: 'production', where: 'Diamond Foundry Magento integration service' },
  { name: 'RabbitMQ', aliases: ['message queue'], level: 'production', where: 'Diamond Foundry Magento integration service' },
  { name: 'PostgreSQL', aliases: ['postgres'], level: 'production', where: 'Fuze' },
  { name: 'MySQL', level: 'production', where: 'Carbon Health, Vuedata projects' },
  { name: 'MongoDB', aliases: ['mongo'], level: 'production', where: 'Vuedata projects' },
  { name: 'Firebase', aliases: ['firestore', 'fcm'], level: 'production', where: 'Fuze, ADSS, Carbon Health, BlackBook' },
  { name: 'PHP and Laravel', aliases: ['php', 'laravel'], level: 'production', where: 'Diamond Foundry portal, Magento work' },
  { name: 'Python', level: 'worked', where: 'Vuedata projects', notes: 'not a core language' },
  { name: 'Java Spring', aliases: ['spring', 'spring boot', 'springboot'], level: 'familiar', notes: 'used early in his career, not deeply', adjacent: 'Java on Android, Node.js backends' },
  { name: 'Google Cloud', aliases: ['gcp'], level: 'worked', where: 'BlackBook' },
  {
    name: 'Kubernetes',
    aliases: ['k8s', 'eks', 'gke', 'aks', 'helm', 'container orchestration'],
    level: 'leads',
    where: 'Fuze runs on Kubernetes; his team owns it',
    notes: 'he leads it and owns the decisions around it; the hands-on cluster work is done by his engineers',
    adjacent: 'Docker, AWS Lambda and serverless, Terraform, CI/CD with GitHub Actions and EAS',
  },
  {
    name: 'ArgoCD and GitOps',
    aliases: ['argocd', 'argo cd', 'argo', 'gitops'],
    level: 'leads',
    where: 'Fuze deploys with ArgoCD; his team owns it',
    notes: 'he owns the release decisions; the hands-on setup is done by his engineers',
    adjacent: 'CI/CD with GitHub Actions and EAS, release approval through a change advisory board',
  },

  // ── Integrations ──────────────────────────────────────────────────────────
  { name: 'Stripe', level: 'production', where: 'Fuze, Carde.io ticket sales, Tentkotta' },
  { name: 'Subscriptions and in-app purchases (Adapty)', aliases: ['adapty', 'in-app purchase', 'iap', 'subscriptions', 'revenuecat'], level: 'production', where: 'Fuze' },
  { name: 'Apple Pay and Google Pay', aliases: ['apple pay', 'google pay'], level: 'production', where: 'Grover' },
  { name: 'PayPal', level: 'production', where: 'Tentkotta' },
  { name: 'Salesforce and HubSpot integrations', aliases: ['salesforce', 'hubspot', 'crm', 'salesforce integration'], level: 'production', where: 'Ingredients Online, Lemontaps', notes: 'integrating with them through their APIs; Salesforce Apex development is a separate skill (none)' },
  { name: 'Healthcare integrations: Redox, Elation', aliases: ['redox', 'elation', 'ehr', 'emr', 'hl7', 'fhir'], level: 'production', where: 'Carbon Health', notes: 'connected through Redox and Elation; HL7/FHIR specifics not written down' },
  { name: 'Auth0 and SSO', aliases: ['auth0', 'sso', 'oauth', 'authentication'], level: 'production', where: 'Carde.io, Lemontaps' },
  { name: 'Twilio', level: 'production', where: 'Carbon Health' },
  { name: 'Algolia', aliases: ['search'], level: 'production', where: 'BlackBook' },
  { name: 'Agora (live video)', aliases: ['agora', 'webrtc', 'live video'], level: 'production', where: 'NEOU Fitness' },
  { name: 'PubNub', level: 'production', where: 'Carbon Health' },
  { name: 'Analytics and messaging: Mixpanel, Customer.io', aliases: ['mixpanel', 'customer.io', 'analytics'], level: 'production', where: 'Fuze' },
  { name: 'LaunchDarkly and feature flags', aliases: ['launchdarkly', 'feature flags', 'feature flag'], level: 'production', where: 'Carde.io, Grover' },

  // ── Testing and delivery ──────────────────────────────────────────────────
  { name: 'Jest', level: 'production', where: 'ADSS (95% coverage), Corsica Ferries, Carbon Health, HealAZ' },
  { name: 'Detox', level: 'production', where: 'Carbon Health, TheraCentric' },
  { name: 'Vitest and Playwright', aliases: ['vitest', 'playwright', 'e2e'], level: 'production', where: 'Fuze' },
  { name: 'CI/CD with GitHub Actions', aliases: ['github actions', 'ci/cd', 'ci', 'cd', 'continuous integration'], level: 'production', where: 'Fuze' },
  { name: 'Bitrise, Fastlane, App Center', aliases: ['bitrise', 'fastlane', 'app center'], level: 'production', where: 'Vuedata, TheraCentric' },
  { name: 'Sentry', aliases: ['monitoring', 'crash reporting'], level: 'production', where: 'Fuze, ADSS, Corsica Ferries, freelance apps' },

  // ── AI ────────────────────────────────────────────────────────────────────
  { name: 'LLM features in products', aliases: ['llm', 'llms', 'genai', 'generative ai', 'ai features', 'chatbot', 'ai assistant'], level: 'production', where: 'Fuze (AI coach, Moon Mind recommendations, creator assistant), ZAM' },
  { name: 'Prompt design and retrieval (RAG)', aliases: ['rag', 'prompt engineering', 'retrieval', 'embeddings'], level: 'production', where: 'Fuze, ZAM' },
  { name: 'Groq / Llama APIs', aliases: ['groq', 'llama'], level: 'production', where: 'ZAM' },
  { name: 'OpenAI API and AWS Bedrock', aliases: ['openai', 'bedrock', 'gpt'], level: 'worked', needsConfirmation: true, notes: 'mentioned in his older profile; where exactly is not written down' },
  { name: 'AI coding tools: Claude Code, Cursor, AI PR review (Claude, Bugbot)', aliases: ['claude code', 'cursor', 'copilot', 'bugbot', 'ai agents', 'coding agents'], level: 'production', where: 'daily at Fuze, with parallel agents and AI review on every change' },

  // ── Other stacks (Maz's own answers) ──────────────────────────────────────
  { name: '.NET and C#', aliases: ['.net', 'dotnet', 'c#', 'csharp', 'asp.net'], level: 'familiar', notes: 'small projects only' },
  { name: 'Ruby on Rails', aliases: ['rails', 'ruby', 'ror'], level: 'familiar', notes: 'very little, small projects' },
  { name: 'Go', aliases: ['golang'], level: 'familiar', needsConfirmation: true, notes: 'small projects' },
  { name: 'Flutter', aliases: ['dart'], level: 'familiar', notes: 'starter projects', adjacent: 'React Native and native Android in production, so he would ramp up quickly' },
  { name: 'Xamarin', aliases: ['maui', '.net maui'], level: 'familiar', notes: "tried it and wasn't a fan; would think twice about a Xamarin-centred role" },
  { name: 'Ionic', aliases: ['cordova', 'capacitor'], level: 'familiar', notes: 'tried it and chose React Native instead' },
  { name: 'Unity and Unreal Engine', aliases: ['unity', 'unreal', 'unreal engine', 'game engine', '3d'], level: 'familiar', notes: 'tried them; could lead a larger team that has a game or 3D component, but not hands-on' },
  { name: 'Embedded C and IoT', aliases: ['embedded', 'embedded c', 'iot', 'arduino', 'raspberry pi', 'microcontroller', 'firmware'], level: 'familiar', where: 'electronics degree, PG Program in IoT (BITS Pilani), a final-year telematics project in 2016', needsConfirmation: true, notes: 'long ago and he remembers little of the hands-on detail; do not overstate it', adjacent: 'Bluetooth LE medical devices and cellular devices at Carbon Health' },
  { name: 'Electron and Chrome extensions', aliases: ['electron', 'chrome extension', 'chrome extensions', 'browser extension'], level: 'familiar', notes: 'a few small projects and Chrome extensions' },
  { name: 'Windows desktop apps', aliases: ['windows desktop', 'wpf', 'winforms', 'win32', 'uwp'], level: 'none' },
  { name: 'Rust', level: 'none' },
  { name: 'Scala', level: 'none' },
  { name: 'Elixir', aliases: ['phoenix'], level: 'none' },
  { name: 'SAP and ABAP', aliases: ['sap', 'abap'], level: 'none' },
  { name: 'Salesforce Apex development', aliases: ['apex', 'salesforce developer', 'lightning web components', 'lwc'], level: 'none', notes: 'Salesforce integrations through APIs are production-level; Apex development is not' },
  { name: 'Mainframe and COBOL', aliases: ['mainframe', 'cobol'], level: 'none' },
  { name: 'ML model training', aliases: ['machine learning', 'model training', 'pytorch', 'tensorflow', 'fine-tuning', 'data science'], level: 'none', adjacent: 'building LLM features on top of hosted models (production)' },
  { name: 'Spark and Hadoop', aliases: ['spark', 'hadoop', 'big data'], level: 'none' },
  { name: 'Snowflake and data warehouses', aliases: ['snowflake', 'data warehouse', 'bigquery', 'redshift', 'databricks'], level: 'none' },
  { name: 'Blockchain and Solidity', aliases: ['blockchain', 'solidity', 'web3', 'smart contracts', 'ethereum', 'crypto'], level: 'none' },

  // ── Leadership practices ──────────────────────────────────────────────────
  { name: 'Engineering leadership: hiring, performance reviews, budget', aliases: ['hiring', 'performance reviews', 'people management', 'engineering management', 'budget'], level: 'production', where: 'Fuze, team of 10, reports to the CEO' },
  { name: 'Release management and change advisory board', aliases: ['release management', 'change advisory board', 'cab'], level: 'production', where: 'Fuze, releases to eight apps' },
  { name: 'White-label / multi-brand app platforms', aliases: ['white-label', 'white label', 'multi-brand', 'multi-tenant'], level: 'production', where: 'Fuze (eight apps), Carde.io (Kryptik, MetaZoo)' },
];

// ── Matching ────────────────────────────────────────────────────────────────

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function termsOf(skill) {
  const base = skill.name.toLowerCase();
  return [base, ...(skill.aliases ?? [])].map((t) => t.toLowerCase());
}

const MATCHERS = SKILLS.map((skill) => ({
  skill,
  re: new RegExp(`(?<![a-z0-9.])(${termsOf(skill).map(escape).join('|')})(?![a-z0-9])`, 'i'),
}));

/** Skills mentioned in the text (by name or alias). */
export function matchSkills(text) {
  if (!text) return [];
  return MATCHERS.filter((m) => m.re.test(text)).map((m) => m.skill);
}

/** One compact line per skill for the prompt. */
export function skillLine(s) {
  let line = `- ${s.name}: ${LEVEL_PLAIN[s.level]}`;
  if (s.where) line += `; ${s.where}`;
  if (s.notes) line += `; ${s.notes}`;
  if (s.adjacent) line += `; adjacent hands-on: ${s.adjacent}`;
  return line;
}

/** The whole inventory, grouped by level, compact (recruiter mode). */
export function renderInventory() {
  return LEVELS.map((level) => {
    const items = SKILLS.filter((s) => s.level === level);
    if (!items.length) return '';
    if (level === 'production') {
      return `${LEVEL_PLAIN[level]}: ${items.map((s) => s.name).join(', ')}`;
    }
    if (level === 'none') {
      return `${LEVEL_PLAIN[level]}: ${items.map((s) => (s.notes ? `${s.name} (${s.notes})` : s.name)).join(', ')}`;
    }
    return `${LEVEL_PLAIN[level]}:\n${items.map(skillLine).join('\n')}`;
  })
    .filter(Boolean)
    .join('\n');
}
