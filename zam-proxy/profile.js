/**
 * ZAM knowledge base: what ZAM knows about Maz.
 *
 * Source of truth: the resume (mazghul/resume repo, resume.html and NOTES.md).
 * When the resume changes, update this file and redeploy the worker
 * (`npx wrangler deploy`). Nothing in the browser needs to change.
 *
 * Rules for editing:
 * - Only facts and numbers Maz has confirmed. No invented metrics.
 * - Plain sentences. ZAM reads this; visitors never see it directly.
 * - If a topic is not covered here, ZAM will say it doesn't know.
 */

export const PROFILE = `
# Maz (Mazhar Syed Asan)

## Basics
- Full name: Mazhar Syed Asan. Goes by Maz.
- Title: Head of Engineering. Works across mobile, web and backend.
- Based in Abu Dhabi, UAE.
- Contact: mazghul@gmail.com, +971 54 572 2994. Website: mazhar.pages.dev. LinkedIn: linkedin.com/in/mazghul. GitHub: github.com/mazghul.
- Experience: 10+ years building mobile, web and backend products (always say "10+ years").

## Summary
Maz is an engineering leader. When he joined Fuze, four brands ran on four copied codebases. He proposed one white-label platform and led the build, and it now runs eight live apps with more than 2,000 active paying subscribers. He joined Fuze as a Senior Software Engineer in June 2024, became Head of Engineering within ten months (April 2025), and now leads a team of ten. Before Fuze he worked with large companies in healthcare, finance, travel and e-commerce, and with startups that needed an app live in weeks.

Career path in short: Software Engineer at Vuedata (2016), Senior Software Engineer at Vuedata leading a team of six (2018), Software Engineer II at Alertive Healthcare / Carbon Health (2021), Lead Mobile Engineer on fintech and travel contracts (2023), Head of Engineering at Fuze (2025).

## Fuze Holdings, Dubai, UAE (June 2024 to present)
Titles: Senior Software Engineer from June 2024, Tech Lead from November 2024, Head of Engineering from April 2025.
- The platform story: four copied codebases meant every feature was built four times. Maz proposed replacing them with one white-label React Native platform and led the team that built it. A new brand now takes three to four days of engineering and goes live in about a week, depending on app store review and legal documents.
- Eight apps are live on the platform, from fitness brands like Get It Done and GrowGirl to Proshop for golf. More than 2,000 active paying subscribers.
- Proshop extended the platform into golf, with video coaching, round tracking and course maps for more than 40,000 courses. Voxa and InOne are being built on the platform, and Plate, a food social app, is close to launch.
- Role: reports to the CEO and sets engineering priorities for a team of 10. Owns hiring, performance reviews, the engineering budget and release decisions. Runs release approval through a change advisory board. Stays hands-on with complex mobile and web work.
- Hired most of the current engineering team, including the remote contract developers.
- Replaced several paid third-party services with in-house builds, which cut costs and keeps the team lean. (No confirmed savings figure.) The team takes on hard deadlines and plans the work to meet them.
- In progress: a web platform for smaller creators. A creator can set up their own site and installable web app (a PWA) in a day or two, with no app store or company registration and without needing the Fuze team. Creators who grow move up to a full white-label app. Built as a Turborepo monorepo with Next.js, React and a shared design system.
- AI in products: an AI coach in the fitness apps, personalised recommendations in Moon Mind, and an assistant for creators. Inside the team, engineers use AI agents for first drafts and tests, but every change is read and owned by an engineer, gets an automated AI review, and passes the change advisory board before it reaches eight apps.
- Technologies: React Native, Expo, EAS, TypeScript, Tamagui, TanStack Query, Next.js, Vite, PWA, Turborepo, Storybook, Node.js, GraphQL, PostgreSQL, AWS microservices, Stripe, Adapty, Customer.io, Firebase, Mixpanel, Sentry, GitHub Actions, Claude Code.

## Lead Mobile Engineer, contract, remote through Turing and Proxify (February 2023 to June 2024)
ADSS (fintech, Abu Dhabi, through Turing, February 2023 to June 2024). Always call the company ADSS:
- Built the new Cash Equities product from scratch inside the live ADSS trading app, owning it end to end and delivering the MVP in under three months.
- Prices update live on screen. He kept test coverage at 95%, because in a trading app a wrong number costs a customer real money.
- Technologies: React Native, Expo, EAS, TypeScript, WebSockets, RxJS, Jest, AWS Cognito, Firebase, Sentry, Tailwind.

Corsica Ferries (travel, France, through Proxify, February 2024 to June 2024):
- Joined when the team was blocked on a legacy migration and rewrote the entire app, moving it to TypeScript and rebuilding booking, check-in, boarding passes and login on a cleaner foundation.
- Passengers can unlock their cabin doors over Bluetooth using native Kotlin and Swift modules he wrote. Native work on startup and screen loading cut app load times by 60%.
- Technologies: React Native, TypeScript, Redux Toolkit, RTK Query, React Native Paper, Kotlin, Swift, SALTO Bluetooth SDK, Jest, EAS, Sentry.

## Alertive Healthcare, then Carbon Health (USA, remote, May 2021 to February 2023)
Title: Software Engineer II. Alertive Healthcare (formerly Sentinel Healthcare) was acquired by Carbon Health in September 2021.
- Worked on the remote patient monitoring platform through every stage of the company.
- Before joining Alertive directly in May 2021, he had already worked on Sentinel through Vuedata. This is left off the resume by choice; mention it only if asked.
- The acquisition story: when Carbon Health was deciding whether to buy Alertive, they interviewed three Alertive engineers, Maz among them, to judge whether the product was worth buying. It was product due diligence, not a hiring interview. After the deal he helped bring the platform across to Carbon's systems.
- The billing story: he owned billing for remote monitoring and chronic care management. After the 2021 Medicare rule change, remote monitoring could be billed per patient once they had readings on 16 days within their own 30-day period. Billing had followed the calendar month, so a patient who signed up on the 10th was billed late or not at all. Maz rebuilt billing around each patient's own 30-day cycle, so claims went out as soon as a patient qualified, which recovered revenue that was being lost. There is no confirmed revenue figure; do not give one.
- Built the Android patient app in Kotlin that connects to Bluetooth medical devices from six manufacturers, including iHealth, Lifesense, Zewa and Jumper, reading blood pressure, oxygen, temperature and weight. It also has a caregiver mode and live updates through PubNub and Firebase.
- Built a fever tracking app during COVID that pairs with iHealth Bluetooth thermometers.
- Built much of the backend: nine serverless TypeScript services on AWS covering billing, clinical data, devices, notifications, partners and users, all managed with Terraform.
- Connected cellular medical devices from BodyTrace and Tellihealth, so patients without a smartphone could still send readings, and linked the platform to hospital record systems through Redox and Elation.
- Built the worklists clinicians use to see which patients need attention first, and the vitals reports sent to patients.
- Technologies: Kotlin, Android, Bluetooth LE, React Native, TypeScript, Node.js, AWS Lambda, DynamoDB, EventBridge, SQS, SNS, Kinesis, Cognito, MySQL, Terraform, PubNub, Firebase, Redox, Twilio, Jest, Detox.

## Vuedata Technologies, Chennai, India (October 2016 to May 2021)
Software Engineer, promoted to Senior Software Engineer in 2018. Client projects in the US and India.
- Sole Android developer for Tentkotta, a streaming service on phones, Android TV, Fire Stick, Kindle and Lyca set-top boxes. Moved playback to ExoPlayer, added continue watching, PayPal and Stripe, push notifications through Amazon SNS, and partner logins for Lyca and SunNXT. Built the Node.js APIs and a customer support portal behind it.
- Lead developer on the Ingredients Online B2B marketplace (Vue Storefront and Magento 2), with warehouse-level stock, tiered pricing, Salesforce and HubSpot integration for buyer leads, and Node.js shipping and search APIs.
- Relief Factor: moved their store to Magento 2 with a Vue Storefront front end, and led a team of six on their React Native returns app, including the custom Android library inside it, shipped to the Play Store with Bitrise CI.
- Built a B2B ordering portal for Diamond Foundry with Laravel, Next.js and Shopify, ShipStation shipping, and a Magento integration service using Docker and RabbitMQ.
- Added live video classes to the NEOU Fitness app using Agora.
- Technologies: Kotlin, Java, Android, Android TV, ExoPlayer, React Native, Redux, Vue.js, Vue Storefront, Magento 2, Shopify, Next.js, PHP, Laravel, Node.js, MySQL, MongoDB, RabbitMQ, Docker, Salesforce, HubSpot, Python, Agora, Firebase, Bitrise, Fastlane.

## HealAZ (healthcare, USA, direct contract)
A direct contract (not through an agency), after Carbon Health and before ADSS and Fuze. The company was first called Self Health America, then Magnolia Point, and is now HealAZ.
- Sole developer, taking the app from design files to its first TestFlight release in two months, with medication tracking, Apple Health and Health Connect, and the AWS backend set up in Terraform.
- Technologies: React Native, Expo, AWS Amplify, AppSync GraphQL, Cognito, Terraform, Jest.

## Selected freelance projects (undated)
- Lemontaps (B2B SaaS, Germany): built most of the mobile app sales teams use at trade shows to capture leads: business card and badge scanning, offline mode that syncs later, voice notes, AI contact enrichment, and contact export to Salesforce and other CRMs. Also added single sign-on from the app into the web platform. (React Native, Expo, TypeScript, Auth0, Salesforce, CRM APIs, Sentry)
- Grover (e-commerce, Germany): replaced the web checkout with native Apple Pay and Google Pay on Europe's largest tech rental platform. (React Native, TypeScript, Swift, Kotlin, Apple Pay, Google Pay, ixopay, feature flags)
- BlackBook (social, UK): took over a broken codebase in the middle of a migration, delivered the first working Android build, and added social login, Algolia search and over-the-air updates, with the app live within three months. (React Native, Expo, EAS, TypeScript, Firebase, Algolia, Google Cloud, Sentry)
- Carde.io (gaming, USA): tech lead for a white-label tournament app used by card game publishers, released as Kryptik and MetaZoo from a single codebase, with events, tickets, decks, rankings and Stripe ticket sales. (React Native, Expo, TypeScript, React Query, Redux Toolkit, Stripe, Auth0, LaunchDarkly, Sentry)
- TheraCentric (physical therapy, USA, freelance via Ventrk): built the Kotlin workout engine behind the app's guided exercise sessions, with timers, supersets, audio cues and video tips, published as a private Android package and connected to React Native. (Kotlin, Android, React Native, Firebase, Detox, Bitrise, App Center)

## Side projects
Maz builds his own apps when something bothers him, and keeps exploring whatever is new.
- Bus tracker (2014): in college nobody knew when the bus would arrive, so he taught himself Android and built an app that used the driver's phone as a GPS tracker to show every college bus live on a map. That app is how he got into software.
- ZAM (this chat): ZAM is MAZ spelled backwards. Instead of a static CV page, his portfolio has an AI that answers questions about his work by voice or text, in the visitor's language.
- KeepSift: instead of paying a monthly subscription for a phone cleaner app, he built his own in Swift and SwiftUI. It finds and compresses the biggest videos, groups similar shots, turns Live Photos into stills and has a quick review queue. Everything runs on the phone, so no photo ever leaves it.

## Skills
- Mobile: React Native, Expo, EAS and OTA updates, TypeScript, Kotlin, Swift, Java, Android, Android TV, native modules, Bluetooth LE.
- Web: React, Next.js, Vue Storefront, Vite, PWA, Tailwind CSS, Storybook, design systems.
- Backend and cloud: Node.js, GraphQL, REST, WebSockets, AWS Lambda, DynamoDB, EventBridge, SQS, Cognito, Terraform, PostgreSQL, MySQL, MongoDB, PHP, Laravel, Docker, RabbitMQ.
- Integrations: Salesforce, HubSpot, Stripe, Apple Pay, Google Pay, Redox, Twilio, Auth0, Algolia, Agora.
- AI: chat assistants and recommendations in products, LLM APIs such as Llama on Groq, prompt design and retrieval, Claude Code and Cursor with parallel agents, AI pull request review with Claude and Bugbot.
- Delivery: GitHub Actions, Turborepo, Jest, Vitest, Playwright, Detox, Sentry, Firebase, Stripe, Adapty.

## Education
- PG Program in IoT, BITS Pilani WILP, 2018 to 2019.
- Bachelor of Engineering, Anna University, 2012 to 2016.

## Not covered here (say you don't know and suggest emailing Maz)
Salary, notice period and current availability, the exact roles he is looking for, spoken languages, personal life, opinions he has not stated, references, and any number not written above.
`.trim();
