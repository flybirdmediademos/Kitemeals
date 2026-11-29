# AGENTS.md — Permanent Rules for AI & Developers

> **Project:** Kite Meals (Warangal, Telangana)  
> **Repository:** https://github.com/flybirdmediademos/Kitemeals.git  
> **Platform:** Cloudflare Static (Pages)  
> **Agency:** Fly Bird Media  
> **Last Updated:** 2026-11-29  

---

## 1. Deployment & Branching Protocol
* **Deploy ONLY via Git**:
  * `dev` branch = **Staging Environment** (Cloudflare Pages preview deployments / internal QA).
  * `main` branch = **Production Live** (Customer-facing live domain).
* **NEVER USE FTP / SFTP**: Never upload files directly to production or staging servers over FTP, SFTP, or web file managers. All updates must flow through reviewed git commits and automated GitHub deployments.
* **Never Touch Live Production Directly**: All work and new features must be developed locally, verified, and committed to the `dev` branch first.

---

## 2. Secrets, Data & Security Protection
* **NEVER Commit Secrets**: Never commit `.env`, passwords, API tokens, service keys, JWT secrets, or private credentials.
* **Keep Secrets in `.env` Only**: All environment variables and sensitive configuration must be declared in `.env` (which is strictly ignored by `.gitignore`).
* **Update `.env.example`**: Whenever new configuration keys are introduced, add empty placeholder variables to `.env.example`.
* **Never Commit Databases or Dumps**: Never commit `*.db`, `*.sqlite`, or unmigrated `*.sql` files.
* **Never Commit Customer Uploads**: All user uploads (receipts, profile pictures, documents) must be excluded from Git via `.gitignore`.

---

## 3. SEO & Page Architecture Rules
Every newly created page or route MUST satisfy the following foundation:
1. **Title & Meta Description**: Unique, descriptive, and localized for Warangal/Telangana.
2. **Canonical URL**: Self-referencing canonical tag pointing to the absolute production domain (`https://kitemeals.pages.dev/path` or custom live domain).
3. **Open Graph & Twitter Card**: Full social sharing metadata with appropriate preview images.
4. **Single H1 Tag**: Exactly one `<h1>` heading per page containing primary keywords.
5. **Image Optimization**:
   - Descriptive `alt` text for all images.
   - Explicit `width` and `height` attributes to prevent Cumulative Layout Shift (CLS).
   - Lazy loading enabled (`loading="lazy"`).
   - Images compressed to modern WebP format and kept under ~200 KB.
6. **Structured Data (JSON-LD)**:
   - Homepage: `FoodEstablishment` / `LocalBusiness` / `Organization` schema.
   - Products/Dishes: `Product` schema with pricing (INR) and availability.
   - Content pages: `BreadcrumbList` and `FAQPage` schemas where applicable.
7. **Sitemap Maintenance**: Whenever a new public route is added, register it immediately in `sitemap.xml` with its `lastmod` date.

---

## 4. URL & Redirect Integrity
* **Never change or delete an existing public URL without a 301 Redirect**:
  - Add permanent 301 redirects to `_redirects` (and `_headers` if applicable).
  - Format: `/old-path /new-path 301`.
* **Custom 404 Page**: Ensure `404.html` returns an explicit HTTP 404 status and carries `<meta name="robots" content="noindex, follow">`.

---

## 5. Staging Protection (Zero Indexing)
* **Staging Must NEVER Be Indexed**:
  - Cloudflare Pages staging URLs (`*.pages.dev` and version previews) are locked with `X-Robots-Tag: noindex, nofollow` in `_headers`.
  - Client-side script (`assets/js/tracking.js`) dynamically verifies the hostname and enforces `<meta name="robots" content="noindex, nofollow">` on staging and localhost.
  - Never use `robots.txt` Disallow for staging (to allow search engines to see the `noindex` directive).

---

## 6. Analytics & Event Tracking (Production ONLY)
* **Google Tag Manager & GA4**:
  - Tracking code loads **ONLY** in production when a valid `GTM_ID` is supplied.
  - Tracking is **COMPLETELY DISABLED** on staging (`*.pages.dev`) and `localhost`.
* **DataLayer Standards**:
  - Forms / Bookings: `generate_lead`
  - Direct contact: `click_whatsapp`, `click_call`
  - E-commerce / Food Ordering: `view_item`, `add_to_cart`, `begin_checkout`, `purchase` (value in INR, transaction_id, items array).

---

## 7. Database Migrations Protocol
* All database schema alterations must be scripted as numbered SQL migration files:
  - Example: `database/migrations/002_add_delivery_zones.sql`
  - Never modify live tables directly without a versioned migration script.
