# Maz — Tech Lead Portfolio

Personal portfolio site for **Mazhar Syed Asan** — Tech Lead & Mobile Engineer based in Abu Dhabi, UAE.

Live: [mazghul.pages.dev](https://mazghul.pages.dev)

## Built with

- **React + TypeScript + Vite** — core framework
- **Tailwind CSS** — styling
- **Framer Motion** — animations (scroll-triggered, stagger, hover)
- **Lucide React** — icons
- **cobe** — WebGL interactive globe showing global work locations
- **Groq (Llama 3.3-70b)** — AI powering the ZAM chat widget
- **Cloudflare Worker** — proxy to keep the Groq API key server-side

## Features

- Interactive WebGL globe with clickable city markers
- ZAM AI chat — ask anything about Maz's experience, projects, availability
- Voice input via Web Speech API
- 3D holographic tilt effect on project cards
- Filterable project gallery (20+ apps across 6 industries)
- WhatsApp CTA — auto-triggers after hiring conversations
- Cursor glow ambient light effect

## ZAM

ZAM (MAZ reversed 😄) is the AI chat widget on the site. It runs on Groq's Llama 3.3-70b model, secured via a Cloudflare Worker proxy — the API key never reaches the browser.

## Local development

```bash
npm install
cp .env.example .env
# add your VITE_GROQ_API_KEY or VITE_ZAM_PROXY_URL to .env
npm run dev
```

## Deploy

**ZAM proxy (Cloudflare Worker):**
```bash
cd zam-proxy
npx wrangler deploy
npx wrangler secret put GROQ_API_KEY
```

**Portfolio site (Cloudflare Pages):**
```bash
npm run build
npx wrangler pages deploy dist --project-name=mazghul
```

Or connect GitHub repo to Cloudflare Pages for auto-deploys on every push.

## Contact

📧 mazghul@gmail.com | 📞 +971 54 57 22994 | 📍 Abu Dhabi, UAE
