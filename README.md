# 🪁 Kite Meals — Warangal, Telangana

> **Agency:** Fly Bird Media  
> **Repository:** https://github.com/flybirdmediademos/Kitemeals.git  
> **Platform:** Cloudflare Static (Pages)  
> **Staging Environment:** Cloudflare Pages Preview (`*.pages.dev`)  
> **Live Domain Target:** `https://kitemeals.pages.dev` (or Custom Domain when acquired)  

---

## 📌 Project Overview
**Kite Meals** is a premium multi-restaurant food ordering and delivery web application built for the tri-cities of **Warangal, Hanamkonda, and Kazipet, Telangana**.

### Key Highlights:
1. **Customer Experience**: Location-based restaurant discovery, dish menus, add-on customization, coupon discounts, simulated payment & COD, live order tracking, and 6-digit delivery OTP verification.
2. **SEO & Discovery Foundation**:
   - Schema.org structured data (`FoodEstablishment`, `WebSite`, `BreadcrumbList`, `FAQPage`, `Product`).
   - Standardized `robots.txt` permitting major web and AI search crawlers (`Googlebot`, `Bingbot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`).
   - Dynamic XML sitemap (`sitemap.xml`) referencing canonical URLs.
   - Zero staging indexing via Cloudflare `_headers` (`X-Robots-Tag: noindex, nofollow` for `*.pages.dev`).
3. **Analytics & Lead Tracking**:
   - Production-only Google Tag Manager loader.
   - Built-in `window.Analytics` helper supporting `generate_lead`, `click_whatsapp`, `click_call`, and full e-commerce events (`view_item`, `add_to_cart`, `begin_checkout`, `purchase`).

---

## 🛠️ Project Structure

```text
kite meals/
├── index.html              # Main application entry with full SEO & schema
├── 404.html                # Custom 404 error page (HTTP 404, noindex)
├── _headers                # Cloudflare Pages security & staging noindex headers
├── _redirects              # Cloudflare Pages 301 permanent redirects
├── robots.txt              # Crawler permissions & AI search crawler directives
├── sitemap.xml             # XML Sitemap with canonical URLs
├── .env.example            # Environment variable template (No secrets)
├── .env                    # Local environment config (Git-ignored)
├── .gitignore              # Complete exclusions (secrets, logs, caches)
├── AGENTS.md               # Permanent engineering & AI rules
├── README.md               # Project guide and deployment workflows
├── assets/
│   └── js/
│       └── tracking.js     # Production-only GTM & dataLayer event tracker
├── database/
│   ├── migrations/
│   │   └── 001_initial_schema.sql  # Versioned database schema
│   └── seed.sql            # Initial demo seed data
├── public/                 # Static assets copied directly to build output
├── src/                    # Frontend React source code
└── server/                 # Local Node/Express API server (optional/backend)
```

---

## 💻 Local Development Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* [npm](https://www.npmjs.com/)

### 1. Installation
```bash
npm install
```

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Update local variables as needed (e.g. `PORT=5000`, `APP_ENV=local`).

### 3. Running Locally
* **Run Frontend Client (Vite)**:
  ```bash
  npm run dev:client
  ```
  Access at: `http://localhost:3000`

* **Run Fullstack (Express API + Vite)**:
  ```bash
  npm run dev
  ```
  Access at: `http://localhost:5000`

---

## 🚀 Deployment Workflow

This project adheres strictly to **Git-based Continuous Deployment**:

* **Staging / Preview (`dev` branch)**:
  - All feature additions, bugfixes, and layout tweaks are committed to the `dev` branch.
  - Cloudflare Pages automatically builds preview deployments at `*.pages.dev`.
  - Staging URLs are automatically blocked from search engine indexing via `_headers` (`X-Robots-Tag: noindex, nofollow`).

* **Production Live (`main` branch)**:
  - Once tested and approved on `dev`, changes are merged into `main`.
  - Cloudflare Pages automatically deploys the live version.
  - Production tracking (GTM) activates only on the production host.

> **CRITICAL RULE**: Never use FTP, SFTP, or manual file uploads. All updates flow through GitHub.
