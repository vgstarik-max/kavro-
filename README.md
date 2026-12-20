# Kavra Agency

Premium one-page site for Kavra Agency, built with React and Vite.

## Run locally

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm start
```

The contact form posts to `/api/contact`. Copy `.env.example` to `.env`, add a Resend API key and a verified sender domain, then deploy the Vite output plus `api/contact.js` to Vercel or another serverless host. Locally, `server.mjs` accepts the same endpoint and logs submissions when no key is configured.
