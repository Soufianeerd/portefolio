# Portfolio — Soufiane El Rhadi (`soufianeerd.netlify.app`)

Site vitrine statique optimisé **Agent-Ready Commerce** (4 piliers) et connecté au QG **business-os** (`https://app.serguides.fr`) pour le suivi d'audience RGPD sans cookie et la capture de prospects.

## Architecture des fichiers

- `index.html` : page principale avec balises SEO/OpenGraph, JSON-LD (`ProfessionalService` 24h/24 7j/7 + `FAQPage`), section FAQ, footer légal permanent et formulaire *Mini-audit Agent-Ready gratuit / Contact*.
- `robots.txt`, `sitemap.xml`, `llms.txt` : accès crawlers et agents IA (`Googlebot`, `OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`).
- `mentions-legales.html`, `confidentialite.html`, `cgv-cgu.html`, `cookies.html`, `legal.css` : conformité légale FR/UE.
- `config.js` & `business-os.js` : suivi `pageview` / `cta_click` sans cookie (`POST /api/public/track`, `keepalive: true`) et soumission leads (`POST /api/public/leads` avec honeypot `website_hp`).
- `netlify.toml` : injection optionnelle de la variable d'environnement `BUSINESS_OS_URL` (`NEXT_PUBLIC_BUSINESS_OS_URL`, `VITE_BUSINESS_OS_URL`, `PUBLIC_BUSINESS_OS_URL` ou `BUSINESS_OS_URL`) dans `config.js` avec fallback `https://app.serguides.fr`, plus en-têtes UTF-8 pour `llms.txt`, `robots.txt` et `sitemap.xml`.

## Configuration Netlify (optionnelle)

Par défaut, le site pointe automatiquement sur `https://app.serguides.fr`. Pour surcharger l'URL du QG sur Netlify :
1. Ouvrir **Site configuration → Environment variables**.
2. Définir `PUBLIC_BUSINESS_OS_URL` (ou `NEXT_PUBLIC_BUSINESS_OS_URL` / `VITE_BUSINESS_OS_URL`).
3. Relancer un déploiement Netlify.

## Checklist avant mise en production définitive

- Remplacer les marqueurs `[À COMPLÉTER]` dans `mentions-legales.html` (SIRET, adresse postale, téléphone, mention TVA).
