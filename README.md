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

The portfolio itself is a static frontend. The only backend component is a Cloudflare Worker used to protect the Groq API key.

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
  | POST request
  v
Cloudflare Worker proxy
  |
  | adds GROQ_API_KEY server-side
  v
Groq chat completions API
  |
  | streamed response
  v
ZAM renders the answer in the portfolio
```

The browser handles voice-to-text through the Web Speech API. No paid speech-to-text provider is used.

## ZAM

ZAM is the portfolio assistant. The name is **MAZ** reversed.

It uses Mazhar's profile as an in-context system prompt on each request. This keeps the setup simple: no fine-tuning, no vector database, and no separate content management system.

ZAM supports:

- Streaming AI responses from Groq.
- Voice input through `SpeechRecognition` / `webkitSpeechRecognition`.
- Local keyword fallback when no AI key is configured.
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
| AI | Groq, Llama 3.3-70b, SSE streaming |
| Voice | Web Speech API |
| Hosting | Cloudflare Pages |
| Proxy | Cloudflare Worker |
| Tooling | ESLint, typescript-eslint, PostCSS, Autoprefixer |

## Cost Notes

Voice input is free because it uses the browser's built-in speech recognition.

The only usage-based cost is the Groq API call made after a visitor sends a typed or transcribed question.

## Local Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Environment variables:

```bash
# Development only. This exposes the key in the browser bundle.
VITE_GROQ_API_KEY=

# Recommended for production. Points the frontend to the Worker proxy.
VITE_ZAM_PROXY_URL=
```

## Deployment

Deploy the Worker proxy:

```bash
cd zam-proxy
npx wrangler deploy
npx wrangler secret put GROQ_API_KEY
```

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
