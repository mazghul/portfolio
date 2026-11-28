/**
 * ZAM knowledge: Maz's work history.
 *
 * Source of truth: the resume (mazghul/resume repo, resume.html and NOTES.md).
 * When the resume changes, update this file. The GitHub Action deploys the
 * worker when this lands on main.
 *
 * CORE is sent with every question. Each entry in SECTIONS is only sent when
 * the conversation mentions one of its keywords (keeps the prompt small for
 * Groq's free tokens-per-minute limit). Technologies per job live in
 * skills.js, so they are not repeated here.
 *
 * Rules for editing:
 * - Only facts and numbers Maz has confirmed. No invented metrics.
 * - Plain sentences, written about Maz in the third person (ZAM turns them
 *   into first person when it answers).
 * - Keywords are lowercase and matched as whole words / phrases.
 */

export const CORE = `
## Basics
- Mazhar Syed Asan, goes by Maz. Head of Engineering, working across mobile, web and backend. Based in Abu Dhabi, UAE.
- 10+ years building mobile, web and backend products (always say "10+ years").
- Contact: mazghul@gmail.com, +971 54 572 2994, mazhar.pages.dev, linkedin.com/in/mazghul, github.com/mazghul.

## Summary
When Maz joined Fuze, four brands ran on four copied codebases. He proposed one white-label platform and led the build. It now runs eight live apps with more than 2,000 active paying subscribers. He joined Fuze as a Senior Software Engineer in June 2024, became Tech Lead in November 2024 and Head of Engineering in April 2025 (within ten months), and leads a team of 10. Before Fuze he worked with large companies in healthcare, finance, travel and e-commerce, and with startups that needed an app live in weeks.

## Timeline
- Fuze Holdings, Dubai: June 2024 to present. Head of Engineering since April 2025.
- ADSS (fintech, Abu Dhabi): contract through Turing, February 2023 to June 2024. Built the Cash Equities product in the ADSS trading app.
- Corsica Ferries (travel, France): contract through Proxify, February 2024 to June 2024. Rewrote the app, Bluetooth cabin unlocking.
- HealAZ (healthcare, USA): direct contract after Carbon Health and before ADSS and Fuze. Sole developer.
- Alertive Healthcare, acquired by Carbon Health in September 2021 (USA, remote): Software Engineer II, May 2021 to February 2023. Remote patient monitoring.
- Vuedata Technologies, Chennai: October 2016 to May 2021. Software Engineer, Senior Software Engineer from 2018, led a team of six.
- Freelance projects (undated): Lemontaps, Grover, BlackBook, Carde.io, TheraCentric (via Ventrk).
- Side projects: ZAM (this chat), KeepSift, a college bus tracker (2014).
- Education: PG Program in IoT, BITS Pilani WILP (2018 to 2019); B.E. Electronics and Instrumentation, Anna University (2012 to 2016).
`.trim();

export const SECTIONS = [
  {
    id: 'fuze',
    keywords: ['fuze', 'white-label', 'white label', 'whitelabel', 'platform', 'head of engineering', 'current', 'currently', 'now', 'team', 'lead', 'leadership', 'manage', 'management', 'hiring', 'hire', 'budget', 'release', 'get it done', 'growgirl', 'proshop', 'golf', 'moon mind', 'voxa', 'inone', 'plate', 'creator', 'creators', 'pwa', 'fitness', 'promotion', 'promoted', 'cost', 'costs', 'saving', 'savings', 'social sdk', 'subscribers', 'apps', 'kubernetes', 'k8s', 'argocd', 'argo', 'gitops', 'devops', 'infrastructure'],
    text: `
## Fuze Holdings, Dubai, UAE (June 2024 to present)
Titles: Senior Software Engineer from June 2024, Tech Lead from November 2024, Head of Engineering from April 2025.
- Four copied codebases meant every feature was built four times. Maz proposed one white-label React Native platform and led the team that built it. A new brand now takes three to four days of engineering and goes live in about a week, depending on app store review and legal documents.
- Eight apps are live on it, from fitness brands like Get It Done and GrowGirl to Proshop for golf, with more than 2,000 active paying subscribers. Proshop added video coaching, round tracking and course maps for more than 40,000 courses. Voxa and InOne are being built on the platform, and Plate, a food social app, is close to launch. A small Fuze Social SDK is also part of the platform.
- Fuze runs on Kubernetes, with ArgoCD for deploys. His team owns it; Maz leads it and owns the decisions around it, but the hands-on cluster work is done by his engineers.
- Reports to the CEO and sets engineering priorities for a team of 10. Owns hiring, performance reviews, the engineering budget and release decisions, and runs release approval through a change advisory board. Stays hands-on with complex mobile and web work.
- Hired most of the current engineering team, including the remote contract developers.
- Replaced several paid third-party services with in-house builds, which cut costs and keeps the team lean (no confirmed savings figure). The team takes on hard deadlines and plans the work to meet them.
- In progress: a web platform for smaller creators. A creator can set up their own site and installable web app (PWA) in a day or two, with no app store or company registration and without the Fuze team. Creators who grow move up to a full white-label app. Turborepo monorepo with Next.js, React and a shared design system.
- AI in products: an AI coach in the fitness apps, personalised recommendations in Moon Mind, and an assistant for creators. Engineers use AI agents for first drafts and tests, but every change is read and owned by an engineer, gets an automated AI review and passes the change advisory board before it reaches eight apps.
`.trim(),
  },
  {
    id: 'contracts',
    keywords: ['adss', 'ads', 'ads securities', 'trading', 'fintech', 'finance', 'cash equities', 'equities', 'websocket', 'websockets', 'test coverage', 'testing', 'corsica', 'ferries', 'ferry', 'travel', 'bluetooth', 'salto', 'migration', 'turing', 'proxify', 'contract', 'contractor', 'performance'],
    text: `
## Lead Mobile Engineer, contract, remote through Turing and Proxify (February 2023 to June 2024)
ADSS (fintech, Abu Dhabi, through Turing, February 2023 to June 2024). Always call the company ADSS:
- Built the new Cash Equities product from scratch inside the live ADSS trading app, owning it end to end and delivering the MVP in under three months.
- Prices update live on screen. Kept test coverage at 95%, because in a trading app a wrong number costs a customer real money.
Corsica Ferries (travel, France, through Proxify, February 2024 to June 2024):
- Joined when the team was blocked on a legacy migration and rewrote the entire app, moving it to TypeScript and rebuilding booking, check-in, boarding passes and login on a cleaner foundation.
- Passengers can unlock their cabin doors over Bluetooth using native Kotlin and Swift modules he wrote (SALTO Bluetooth SDK). Native work on startup and screen loading cut app load times by 60%.
`.trim(),
  },
  {
    id: 'carbon',
    keywords: ['carbon', 'carbon health', 'alertive', 'sentinel', 'healthcare', 'health', 'medical', 'patient', 'patients', 'remote patient monitoring', 'rpm', 'billing', 'medicare', 'revenue', 'acquisition', 'acquired', 'due diligence', 'iot', 'devices', 'hipaa', 'chronic care', 'serverless', 'terraform', 'covid'],
    text: `
## Alertive Healthcare, then Carbon Health (USA, remote, May 2021 to February 2023)
Software Engineer II. Alertive Healthcare (formerly Sentinel Healthcare) was acquired by Carbon Health in September 2021.
- Worked on the remote patient monitoring platform through every stage of the company. Before joining Alertive directly in May 2021, he had already worked on Sentinel through Vuedata (left off the resume by choice; mention only if asked).
- Acquisition: when Carbon Health was deciding whether to buy Alertive, they interviewed three Alertive engineers, Maz among them, to judge whether the product was worth buying. It was product due diligence, not a hiring interview. After the deal he helped bring the platform across to Carbon's systems.
- Billing: he owned billing for remote monitoring and chronic care management. After the 2021 Medicare rule change, remote monitoring could be billed per patient once they had readings on 16 days within their own 30-day period. Billing had followed the calendar month, so a patient who signed up on the 10th was billed late or not at all. He rebuilt billing around each patient's own 30-day cycle, so claims went out as soon as a patient qualified, which recovered revenue that was being lost. There is no confirmed revenue figure; never give one.
- Built the Android patient app in Kotlin that connects to Bluetooth medical devices from six manufacturers (including iHealth, Lifesense, Zewa and Jumper), reading blood pressure, oxygen, temperature and weight, with a caregiver mode and live updates through PubNub and Firebase.
- Built a fever tracking app during COVID that pairs with iHealth Bluetooth thermometers.
- Built much of the backend: nine serverless TypeScript services on AWS (billing, clinical data, devices, notifications, partners, users), managed with Terraform.
- Connected cellular devices from BodyTrace and Tellihealth for patients without a smartphone, and linked the platform to hospital record systems through Redox and Elation.
- Built the clinician worklists that show which patients need attention first, and the vitals reports sent to patients.
`.trim(),
  },
  {
    id: 'healaz',
    keywords: ['healaz', 'magnolia', 'magnolia point', 'self health', 'self health america', 'healthcare', 'health', 'medication', 'apple health', 'health connect', 'amplify', 'appsync', 'sole developer'],
    text: `
## HealAZ (healthcare, USA, direct contract)
A direct contract (not through an agency), after Carbon Health and before ADSS and Fuze. The company was first called Self Health America, then Magnolia Point, and is now HealAZ.
- Sole developer, taking the app from design files to its first TestFlight release in two months, with medication tracking, Apple Health and Health Connect, and the AWS backend (Amplify, AppSync GraphQL, Cognito) set up in Terraform.
`.trim(),
  },
  {
    id: 'vuedata',
    keywords: ['vuedata', 'chennai', 'india', 'tentkotta', 'streaming', 'ott', 'android tv', 'fire stick', 'exoplayer', 'ingredients online', 'marketplace', 'b2b', 'magento', 'vue storefront', 'vue', 'relief factor', 'returns', 'diamond foundry', 'shopify', 'laravel', 'php', 'neou', 'agora', 'video', 'e-commerce', 'ecommerce', 'commerce', 'early career', 'first job', 'team of six'],
    text: `
## Vuedata Technologies, Chennai, India (October 2016 to May 2021)
Software Engineer, promoted to Senior Software Engineer in 2018. Client projects in the US and India.
- Sole Android developer for Tentkotta, a streaming service on phones, Android TV, Fire Stick, Kindle and Lyca set-top boxes. Moved playback to ExoPlayer, added continue watching, PayPal and Stripe, push notifications through Amazon SNS, and partner logins for Lyca and SunNXT. Built the Node.js APIs and a customer support portal behind it.
- Lead developer on the Ingredients Online B2B marketplace (Vue Storefront and Magento 2), with warehouse-level stock, tiered pricing, Salesforce and HubSpot integration for buyer leads, and Node.js shipping and search APIs.
- Relief Factor: moved their store to Magento 2 with a Vue Storefront front end, and led a team of six on their React Native returns app, including the custom Android library inside it, shipped to the Play Store with Bitrise CI.
- Diamond Foundry: built a B2B ordering portal with Laravel, Next.js and Shopify, ShipStation shipping, and a Magento integration service using Docker and RabbitMQ.
- Added live video classes to the NEOU Fitness app using Agora.
- Also worked on Sentinel (later Alertive Healthcare) through Vuedata before 2021 (not on the resume; mention only if asked).
`.trim(),
  },
  {
    id: 'freelance',
    keywords: ['freelance', 'projects', 'project', 'portfolio', 'apps', 'built', 'shipped', 'lemontaps', 'trade show', 'crm', 'grover', 'apple pay', 'google pay', 'checkout', 'payments', 'payment', 'blackbook', 'social', 'algolia', 'carde', 'carde.io', 'kryptik', 'metazoo', 'tournament', 'gaming', 'card game', 'theracentric', 'physical therapy', 'ventrk', 'workout', 'germany', 'uk'],
    text: `
## Selected freelance projects (undated)
- Lemontaps (B2B SaaS, Germany): built most of the mobile app sales teams use at trade shows to capture leads: business card and badge scanning, offline mode that syncs later, voice notes, AI contact enrichment, and contact export to Salesforce and other CRMs. Also added single sign-on from the app into the web platform.
- Grover (e-commerce, Germany): replaced the web checkout with native Apple Pay and Google Pay on Europe's largest tech rental platform.
- BlackBook (social, UK): took over a broken codebase in the middle of a migration, delivered the first working Android build, and added social login, Algolia search and over-the-air updates, with the app live within three months.
- Carde.io (gaming, USA): tech lead for a white-label tournament app used by card game publishers, released as Kryptik and MetaZoo from a single codebase, with events, tickets, decks, rankings and Stripe ticket sales.
- TheraCentric (physical therapy, USA, freelance via Ventrk): built the Kotlin workout engine behind the app's guided exercise sessions, with timers, supersets, audio cues and video tips, published as a private Android package and connected to React Native.
`.trim(),
  },
  {
    id: 'side',
    keywords: ['side project', 'side projects', 'personal project', 'hobby', 'zam', 'chat', 'chatbot', 'this site', 'website', 'keepsift', 'swiftui', 'photo', 'photos', 'bus', 'tracker', 'college', 'got into', 'curious', 'ai', 'llm', 'amanah', 'amanah gold'],
    text: `
## Side projects
Maz builds his own apps when something bothers him, and keeps exploring whatever is new.
- Bus tracker (2014): in college nobody knew when the bus would arrive, so he taught himself Android and built an app that used the driver's phone as a GPS tracker to show every college bus live on a map. That app is how he got into software.
- ZAM (this chat): ZAM is MAZ spelled backwards. Instead of a static CV page, his portfolio has an AI version of him that answers questions about his work by voice or text, in the visitor's language.
- KeepSift: instead of paying a monthly subscription for a phone cleaner app, he built his own in Swift and SwiftUI. It finds and compresses the biggest videos, groups similar shots, turns Live Photos into stills and has a quick review queue. Everything runs on the phone, so no photo ever leaves it.
- Amanah Gold (2025 to 2026): an app he worked on, but no details have been written down yet. Say so if asked.
`.trim(),
  },
];

/** Everything, in order (used for recruiter mode and tests). */
export const PROFILE = [CORE, ...SECTIONS.map((s) => s.text)].join('\n\n');
