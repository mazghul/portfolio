# Site audit (mazhar.pages.dev)

What the portfolio is made of, where each claim lives, and what the `site/fix-facts` branch changed to match the resume (`mazghul/resume`: `resume.html`, `NOTES.md`).

## Stack and deployment

- React 19, Vite 8, TypeScript, Tailwind 3, Framer Motion, cobe (WebGL globe), lucide-react, i18next.
- A client-rendered single-page app. `index.html` has an empty `#root`, so a crawler that does not run JavaScript sees only the `<head>` meta tags and JSON-LD.
- Hosted on Cloudflare Pages (`npx wrangler pages deploy dist --project-name=mazhar`, or a Git-connected Pages project). `public/_headers` sets the CSP and the security headers. `public/robots.txt` and `public/sitemap.xml` cover a single URL.
- `zam-proxy/` is a Cloudflare Worker that keeps the Groq key on the server for the ZAM chat.

## Page structure (`src/App.tsx`, top to bottom)

| Section | File | Content source |
| --- | --- | --- |
| Intro splash | `components/IntroScreen.tsx` | Shown once per session (`sessionStorage maz_intro_seen`) |
| Navbar + language switcher | `components/Navbar.tsx`, `LangSwitcher.tsx` | i18n `nav.*` |
| Hero | `sections/HeroSection.tsx` | i18n `hero.*`; counters in `STAT_KEYS` (file) |
| Tech ticker | `sections/TechTicker.tsx` | Icons from cdn.simpleicons.org |
| About | `sections/AboutSection.tsx` | i18n `about.*`; counters, skills, education and certifications are hard-coded in the file; years per skill in `data/techYears.ts`; live GitHub stats from api.github.com and github-contributions-api.jogruber.de |
| Global Reach globe | `components/WorkGlobe.tsx` (inside About) | `MARKERS` array in the file (English only) |
| Experience timeline | `sections/ExperienceSection.tsx` | `EXPERIENCES` array in the file (English only) |
| Services | `sections/ServicesSection.tsx` | i18n `services.items` (en has 6 items; de/fr/ar/ta have 5, with no AI item) |
| Projects + modal | `sections/ProjectsSection.tsx`, `components/ProjectModal.tsx` | `data/projects.ts` (English only) |
| Testimonials | `sections/TestimonialsTicker.tsx` | `data/testimonials.ts` (quotes from LinkedIn recommendations) |
| Contact | `sections/ContactSection.tsx` | Web3Forms (`VITE_WEB3FORMS_KEY`) or Formspree (`VITE_FORMSPREE_URL`), with a `mailto:` fallback, a honeypot and a time check; WhatsApp link |
| ZAM chat | `components/AskMaz.tsx`, `lib/mazAI.ts` | System prompt and keyword fallback in `mazAI.ts` (being rewritten on another branch) |
| Cookie notice | `components/CookieNotice.tsx` | Static text that mentions Cloudflare Web Analytics; consent is saved in `localStorage maz_cookie_consent` |

## i18n

`src/i18n/index.ts` loads `en`, `ar`, `de`, `fr` and `ta` from `src/i18n/locales/*.json`, with English as the default and the fallback. The switcher sets `dir="rtl"` for Arabic. Only the strings in these JSON files are translated. The experience timeline, the project cards, the globe, the skills, education and certifications always show in English.

## Where the factual claims live

- **Headline, summary, counters:** `index.html` (title, meta description, OG and Twitter tags, JSON-LD), the `hero.*` and `about.*` locale keys, `STAT_KEYS` in `HeroSection.tsx` and `AboutSection.tsx`, and `public/site.webmanifest`.
- **Jobs and dates:** `ExperienceSection.tsx`, `WorkGlobe.tsx` and `data/projects.ts` (the role line on each card).
- **Team and leadership claims:** the `services.items[2]` locale key, the About bio, the Fuze project card and the Fuze experience entry.
- **ZAM answers:** `src/lib/mazAI.ts` (not touched on this branch).

## What changed on this branch

1. **Experience timeline**
   - Fuze:
     - Joining title corrected to Senior Software Engineer (Jun 2024), then Tech Lead (Nov 2024) and Head of Engineering (Apr 2025).
     - Removed: 6 live products, the ~70% launch-cost cut, "team built from scratch", leveling rubrics, 20+ interviews, the RFC process and "10+ engineers".
     - Added from the resume: four codebases replaced by one platform, 3–4 days of engineering per brand, live in about a week, 8 live apps, a team of 10, ownership of hiring, reviews, budget and releases, and the change advisory board.
   - ADS: contract through Turing. Corsica: Lead Mobile Engineer through Proxify. The 60% faster load times came from startup and screen-loading work, not from the SALTO Bluetooth modules.
   - Carbon Health: now "Alertive Healthcare → Carbon Health", USA (remote), Software Engineer II. The 20% revenue claim is gone. The entry now describes the billing rebuild around each patient's own 30-day cycle after the 2021 Medicare rule change, and the acquisition due diligence.
   - Vuedata: the returns app was for Relief Factor. NEOU work was the Agora live video classes only.
   - Carde.io (May–Nov 2023, Abu Dhabi) and Ventrk (Sep 2020–May 2022) are no longer dated jobs. They now sit in one undated "Selected freelance projects" entry with Grover, BlackBook, Lemontaps and HealAZ, as in the resume.
2. **Project cards** (`data/projects.ts`)
   - Fuze, Carbon Health, Corsica and ADS cards fixed the same way as the timeline.
   - Removed: the "CEO recognition" (Corsica), the "CEO-level demos" (ADS), the Corsica loyalty system, and the 20% Python threading figure (Relief Factor).
   - Carde.io is now marked as a freelance USA client, with the resume's description and tech list.
   - Grover, BlackBook, HealAZ and TheraCentric are marked freelance. HealAZ is "sole developer", as in the resume.
3. **Globe**
   - Freelance markers are undated ("Freelance").
   - Magnolia Point was the former name of HealAZ, so the duplicate Seattle "real estate" marker now shows TheraCentric via Ventrk. The Arizona marker is now HealAZ.
   - Grover and BlackBook descriptions now match the resume.
   - Carbon Health title corrected (it said "Lead Software Engineer").
   - ADS moved to the Abu Dhabi marker with its real dates.
   - The Scania internship is kept but undated and toned down.
4. **Counters:** 20+ apps shipped is now 8 live apps, and 10+ engineers led is now team size 10, in the hero and About, with labels in all 5 locales. Years (10+) and industries (6) are unchanged.
5. **About text:**
   - The bio is rewritten in plain first person from the resume summary, in all 5 locales.
   - The hero role now uses the resume headline: "Mobile, Web & Backend".
   - The Tech Leadership service now says a team of 10, hiring, reviews and the change advisory board.
   - The English AI service now describes the resume's AI features instead of OpenAI and Bedrock.
   - The footer title in de/fr/ar/ta changed from Tech Lead to Head of Engineering.
   - HIPAA is removed from the Tools skills. It is still listed as a certificate.
6. **SEO:** `index.html` title, meta, OG, Twitter and JSON-LD; the web manifest description; the sitemap `lastmod`; README title.
7. **Counter bug:** `AnimatedCounter` started at 0, so anything that read the page before the counters scrolled into view saw "0+". It now starts at the real value and resets to 0 before first paint only when it is going to animate. It does not animate at all for `prefers-reduced-motion` or for automated browsers (`navigator.webdriver`). Raw HTML fetchers still see no numbers in the body because the site is client-rendered, but the meta description now carries the real ones.

## What was left as is, and why

- **`src/lib/mazAI.ts`, `src/components/AskMaz.tsx` and `zam-proxy/`:** being rewritten on another branch. `mazAI.ts` still has every old claim: 6 apps, ~70%, rubrics and 20+ interviews, the 20% revenue claim, Carde.io and Ventrk as dated jobs, "Senior Mobile Engineer", "Over 20 in production", "Tech Lead" as the current title.
- **Translations:** I checked the de and fr texts with care. The Arabic and especially the Tamil texts should be read by a native speaker before release.
- **Claims the resume neither confirms nor contradicts** (kept, because they read as public product facts or older detail rather than headline metrics):
  - ProShop: TESTZONE, Clubhouse, "world-class coaches".
  - Moon Mind: "70+ practices", "rated 5.0".
  - Relief Factor: 1M+ customers. Ingredients Online: 50,000+ users and a $550,000 order.
  - Fuze Social SDK.
  - Saravana Store.
  - TheraCentric: the 3-person team and the Node.js backend.
  - Tentkotta: "built from scratch".
  - The ZAM card's "80% payload reduction".
  - Grover and BlackBook role titles.
  Worth a review by Maz.
- **Diamond Foundry:** the card says Next.js and Shopify, while the resume says Laravel and React with ShipStation and a Magento integration. Left alone because I could not tell which is right.
- **AI skills list** (OpenAI API, AWS Bedrock, Cloudflare AI, RAG) and the years in `data/techYears.ts`: these are not in the resume, but I can't disprove them.
- **Hero tagline** "AI-augmented. Leading teams. Shipping fast." and the CI/CD service text: tone only, no false facts.
- **Testimonials:** quotes from other people, unchanged.
- **Cookie notice:** it mentions Cloudflare Web Analytics, but `index.html` loads no beacon script, and the CSP (`script-src 'self'`) would block `static.cloudflareinsights.com` if Pages injected one. Either the notice is out of date or analytics is not running. This needs a decision, not a text fix.
- **JSON-LD `alumniOf`:** BITS Pilani. It was a PG programme (WILP), so this is acceptable but loose.
- **Pre-existing lint errors** (15 errors, 2 warnings) in AskMaz, CursorGlow, IntroScreen, LangSwitcher, MorphBlob, Navbar, ParticleCanvas, ContactSection, HeroSection (`prefer-const`) and WorkGlobe (a warning). None were introduced by this branch.
