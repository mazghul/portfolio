# v2 content

Content for the rebuild of mazhar.pages.dev. There is no website code here yet, only the words, facts and shot lists the new site will be built from. Nothing in this folder changes the current site.

The resume (`resume.html` and `NOTES.md` in the resume repo) is the source of truth. Where the old site disagreed with the resume, the resume won, and the old claim was left out.

## What each file is

| File | What it is |
|---|---|
| `profile.ts` | The single facts file: name, headline, contact links, jobs with exact titles and dates, freelance projects (undated), side projects, education, skills, and the list of numbers the site is allowed to use. Typed, and the site and ZAM should both read from it. |
| `projects.ts` | Short entries for freelance work, earlier Vuedata client projects and Lab projects, each with a one or two sentence description, tags and an image slot. |
| `testimonials.ts` | The thirteen LinkedIn recommendations, copied unchanged from `src/data/testimonials.ts`. |
| `case-studies/fuze-white-label-platform.mdx` | Launch case study: four codebases into one platform. |
| `case-studies/carbon-health-remote-monitoring.mdx` | Launch case study: remote patient monitoring and the billing rebuild. |
| `case-studies/corsica-ferries-rewrite.mdx` | Launch case study: rewriting the stuck Corsica Ferries app. |
| `case-studies/ads-cash-equities.mdx` | Outline only, for after launch. |
| `home.md` | Draft home page copy: intro, product wall, selected work, the journey 2014 to today, Lab, recommendations, ZAM, contact. |
| `assets-checklist.md` | The images and recordings you need to provide, the permission tracker for client work, what I can make in code, and the folder and file naming plan. |

The `.ts` files type-check on their own with:

```
tsc --ignoreConfig --noEmit --strict --target es2022 --module esnext --moduleResolution bundler v2-content/*.ts
```

## What you need to review or fill in

Search the folder for `TODO (Maz)` to find each one in place.

### Read and approve

- [ ] Read all three launch case studies and `home.md` for voice. Change anything that doesn't sound like you.
- [ ] Check that every fact in `profile.ts` still matches the resume.

### Case studies: write these yourself

Each launch case study ends with two sections for you, with prompting questions:

- [ ] Fuze: "Alternatives I considered" and "What I'd do differently today"
- [ ] Carbon Health: "Alternatives I considered" and "What I'd do differently today"
- [ ] Corsica Ferries: "Alternatives I considered" and "What I'd do differently today"
- [ ] ADS (after launch): the same two sections

### Fuze case study: confirm

- [ ] How the four copied codebases came about, and how far apart they had drifted.
- [ ] Team size when the platform work started, whether the old apps kept shipping during the build, and any fixed deadline.
- [ ] What differs per brand (name, look, content, subscriptions, features).
- [ ] Why React Native and Expo were the base (did the four apps already use them?).
- [ ] How a brand is defined on the platform and how per-brand builds are produced with EAS.
- [ ] Which paid third-party services were replaced, and an approximate saving if you want to share one.
- [ ] The names of all eight live apps.

### Carbon Health case study: confirm

- [ ] Whether to mention HIPAA or other healthcare data rules, and how they shaped the design.
- [ ] How the cycle-based billing was built, and how existing patients moved to their own cycles.
- [ ] Which of the nine services you designed yourself, and how the Bluetooth layer handled six manufacturers.
- [ ] A revenue number for the billing change, only if you can confirm one. None is used now.

### Corsica Ferries case study: confirm

- [ ] What the legacy migration was, and how long the team had been stuck.
- [ ] Team size, and whether you worked with in-house developers or mostly alone.
- [ ] What made a rewrite better than finishing the migration, and how Corsica Ferries agreed to it.
- [ ] Whether old and new apps ran side by side or the new one replaced the old in one release.
- [ ] How the 60% load time cut was measured.

### ADS outline: confirm

- [ ] What the app offered before Cash Equities, and which market it targeted.
- [ ] Why WebSockets with RxJS for live prices.
- [ ] The main screens and flows (the old site said Home, Search, Products and Accounts).
- [ ] Whether and when the product launched to customers.

### Facts and projects: confirm

- [ ] Whether the phone number should appear on the public site (`profile.ts`).
- [ ] The full list of the eight live Fuze apps (`profile.ts`, product wall).
- [ ] Amanah Gold (2025 to 2026): NOTES.md says it exists but it isn't described yet. Add it if you want it on the site.
- [ ] Relief Factor: whether the custom Android library shipped to the Play Store was part of the Relief Factor app (`projects.ts`).
- [ ] ZAM languages: the resume says five languages, the website plan says it answers in any language. Pick one wording (`projects.ts`, `home.md`).
- [ ] Public links for projects. None are included, because the resume has none. Add `link` in `projects.ts` for any you want shown.
- [ ] Rashid Shaikh's recommendation is dated Aug 2020 and mentions a COVID app, while the resume puts Alertive from May 2021. If he is the Sentinel or Alertive founder, the work may have started as Vuedata client work. The recommendation stays unchanged; this only matters if the site shows it next to a job.

### Assets and permissions

- [ ] Go through `assets-checklist.md` and collect what you have.
- [ ] Fill in the permission tracker for each client. Until then, client work shows public store screenshots only.
- [ ] Decide whether to reuse `public/maz-pic.png` or take a new portrait.

## Left out on purpose

These were on the old site but are not in the resume, so they are not here: the 20% revenue uplift, "20+ apps", the ~70% launch cost reduction, "built the team from scratch" and "20+ interviews", "Senior Mobile Engineer" at Fuze, the Fuze Social SDK, Saravana Store, the per-technology years in `techYears.ts`, and the Ingredients Online and Relief Factor traffic and order numbers.
