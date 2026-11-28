# Mazhar Syed Asan — Portfolio

Personal portfolio for **Mazhar Syed Asan**, Head of Engineering (mobile, web and backend) based in Abu Dhabi.

Portfolio: [mazhar.pages.dev](https://mazhar.pages.dev)

## Overview

This site presents Mazhar's work, projects, technical background, and availability. It is built as a static React portfolio with a few interactive pieces:

- A WebGL globe showing places connected to Mazhar's work history.
- Animated sections and project cards.
- A project gallery covering mobile, trading, healthcare, OTT, fitness, e-commerce, and startup work.
- ZAM, a small AI assistant that answers questions about Mazhar's background and experience.
- Browser-based voice input for asking ZAM questions.
- WhatsApp handoff for hiring or availability conversations.

## Architecture

The portfolio itself is a static frontend. The only backend component is the ZAM Cloudflare Worker (`zam-proxy/`), which holds the API key, ZAM's prompt and Maz's profile, and picks the model.

```text
Visitor
  |
  v
React portfolio on Cloudflare Pages
  |
  | typed question or browser speech transcript
  v
ZAM chat widget
  |
  | POST { messages, lang } (conversation only)
  v
ZAM Cloudflare Worker
  |
  | adds system prompt, profile, model and key server-side
  v
Groq (openai/gpt-oss-120b), Workers AI as fallback
  |
  | streamed response
  v
ZAM renders the answer in the portfolio
```

The browser handles voice-to-text through the Web Speech API. No paid speech-to-text provider is used.

## ZAM

ZAM is the portfolio assistant. The name is **MAZ** reversed.

The worker adds Mazhar's profile (`zam-proxy/profile.js`, written from the resume) as an in-context system prompt on each request. This keeps the setup simple: no fine-tuning, no vector database, and no separate content management system. See `zam-proxy/README.md` for deploying and changing the model.

ZAM supports:

- Streaming AI responses (Groq free tier, with Cloudflare Workers AI as fallback).
- Speaks as the AI version of Maz, in the first person, clearly labelled as an AI.
- Recruiter mode: paste a job description for an honest fit check, with skills answered by level.
- Logs questions it couldn't answer and notifies Maz, so the knowledge grows over time.
- Voice input through `SpeechRecognition` / `webkitSpeechRecognition`.
- Short offline answers when the worker is not configured or unreachable.
- Hiring-intent detection.
- WhatsApp links with conversation context.

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS, custom CSS variables |
| Motion | Framer Motion |
| Globe | cobe |
| Icons | Lucide React |
| AI | Groq (gpt-oss-120b) with Workers AI fallback, SSE streaming |
| Voice | Web Speech API |
| Hosting | Cloudflare Pages |
| Proxy | Cloudflare Worker |
| Tooling | ESLint, typescript-eslint, PostCSS, Autoprefixer |

## Cost Notes

Voice input is free because it uses the browser's built-in speech recognition.

ZAM runs on free tiers (Groq free plan and the Workers AI daily allowance), so it costs nothing; heavy traffic hits the free limits instead of a bill.

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Environment variables:

```bash
# Points the frontend to the ZAM worker. For local work, run
# `npx wrangler dev` in zam-proxy/ and use http://localhost:8787.
# Empty = short offline answers only.
VITE_ZAM_PROXY_URL=
```

## Deployment

The ZAM worker deploys automatically: the GitHub Action `.github/workflows/zam-worker.yml` tests it on pull requests and runs `wrangler deploy` when `zam-proxy/` changes on `main`. The one-time setup (Cloudflare token and account ID as GitHub secrets) and how to switch models are in `zam-proxy/README.md`.

Deploy the portfolio:

```bash
npm run build
npx wrangler pages deploy dist --project-name=mazhar
```

The repo can also be connected to Cloudflare Pages for automatic deployments.

## Scripts

```bash
npm run dev      # local dev server
npm run build    # type-check and production build
npm run preview  # preview production build locally
npm run lint     # run ESLint
```

## Contact

**Mazhar Syed Asan**  
Head of Engineering  
Abu Dhabi, UAE

[Email](mailto:mazghul@gmail.com) · [Phone](tel:+971545722994) · [Portfolio](https://mazhar.pages.dev)
