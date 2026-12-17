# Modera Group website — full project documentation (handover)

> Live: **https://modera-group.com** · Code: GitHub `sivanmen/ruflo`, branch `claude/loving-hawking-km9z02`, folder `sites/modera-group/` · PR: https://github.com/sivanmen/ruflo/pull/6
> Last updated: 2026-12-17. This file is the single source of truth for the project. **No secret values are stored in this file or anywhere in git** — see §11.

---

## 1. Company facts (used across the site)

| Item | Value |
|---|---|
| Legal name | Modera Group |
| Address | 2 Plateia Eleftherias, 73132 Chania, Crete, Greece |
| Tax / VAT no. | EL802555027 |
| G.E.MI. (Greek business registry) | 178690758000 |
| Email | support@modera-group.com |
| Phone / WhatsApp | +30 698 392 4820 |
| Positioning | Design-build contractor & development partner in Crete: residential, commercial, hospitality, infrastructure. 10+ years, 60+ projects, one accountable team. |
| Services | Construction · Development · Contractor oversight (owner's rep) · Engineering management · Permits & regulatory |
| Strategic partners | Sivan Invest Group, Harmony Fund |
| Leadership on site | Sivan Menahem (Founder & Chairman, real AI portrait), Yiannis (Co-Founder & MD — surname missing). Other 7 team members are **placeholder personas** with Greek names — replace with real staff. |

## 2. Timeline — what was built, in order

| Date | Milestone | Commit |
|---|---|---|
| 2026-11-16/17 | Research of Crete competitors (ARENCOS, Euroland, CostAnita); site architecture; English master content (all pages + 10 SEO articles); translated to 6 languages by parallel agents; design system, charts, scroll scenes; first build | `83b229f` |
| 2026-11-17 | Hosting on Jetserver cPanel; DNS moved from GoDaddy "Launching soon" to server IP 81.218.79.204; AutoSSL; secure deploy endpoint `deploy.php` + packaging | `379c88b` |
| 2026-11-17 | Client's MODERA logos (transparent dark/light), favicon; hero text bug on wide screens fixed | `adfca34` |
| 2026-11-18 | Full GDPR + Israeli Privacy Law compliance: consent manager, self-hosted fonts, consent-gated Google Maps, own contact handler, privacy/cookie/accessibility/terms pages in 7 languages, accessibility panel, WCAG 2.1 AA | `d4abd8f` |
| 2026-11-18 | Branded HTML enquiry emails (team + client confirmation in 7 languages), security headers (HSTS, CSP…), 320px reflow fixes; audit of all pages clean | `9433dce` |
| 2026-11-18 | All stock imagery replaced with the company's own Crete media from Google Drive (44 images, 2 films); media library; G.E.MI. added | `6b771ff` |
| 2026-11-18 | Hebrew (RTL) privacy policy + accessibility statement; internal compliance docs; marketing-consent register; per-record retention purge | `11f76ff` |
| 2026-11-19 | Google reCAPTCHA v3 on the contact form (lazy-loaded, server-verified) | `8d04ed6` |
| 2026-11-26 | Google Tag Manager (2 containers) + GA4 behind consent, Consent Mode v2, `generate_lead` event; policies updated in 8 languages | `4ba997e` |

## 3. Architecture

- **Static site generator**, zero npm dependencies, Node 20+: `node build.mjs` renders every page in every language into `dist/`.
- **Languages (7 full):** en (x-default), el, fr, de, ru, es, nl. **Hebrew (partial):** `/he/privacy/`, `/he/accessibility/` (RTL), other links fall back to English.
- **Routes per language (23):** home, services, sectors, projects, about, team, insights (+10 articles), contact, privacy, cookies, accessibility, terms, credits, 404.
- **SEO/AI:** canonical + hreflang on every page, `sitemap.xml` with alternates, `robots.txt` (AI crawlers allowed), `llms.txt`, JSON-LD (GeneralContractor with VAT + G.E.MI., WebSite, BreadcrumbList, BlogPosting, FAQPage, Service list, Person).
- **Server side (PHP on cPanel):** `contact.php` + `contact-mail.php` (enquiries), `deploy.php` (deployments). Everything else is static HTML/CSS/JS.

### File map (`sites/modera-group/`)

| Path | Purpose |
|---|---|
| `build.mjs` | Builds all pages, bundles CSS, generates sitemap/robots/llms.txt, Hebrew pages, injects server config into `contact.php` |
| `src/config/site.mjs` | **All settings**: company facts, languages, routes, image map, chart data, consent categories/version, GTM ids, reCAPTCHA site key, mail sender, retention |
| `src/content/<lang>/site.json` | Page copy per language |
| `src/content/<lang>/articles.json` | 10 blog articles per language |
| `src/content/<lang>/legal.json` | Consent banner, accessibility panel, privacy, cookies, accessibility statement, terms |
| `src/content/he/ui.json` | Hebrew header/footer strings |
| `src/templates/*.mjs` | `layout` (head/header/footer/schema), `home`, `pages`, `insights`, `legal`, `charts`, `util` |
| `src/styles/00–06-*.css` | Fonts, tokens/base, components, home sections, inner pages, privacy & a11y UI, RTL |
| `src/assets/js/main.js` | Scroll scenes, parallax, process story, filters, video controls, map gate, form (validation, reCAPTCHA, `generate_lead`) |
| `src/assets/js/privacy.js` | Consent manager, Google Tag Manager loader (Consent Mode v2), accessibility panel |
| `src/server/contact.php` / `contact-mail.php` | Enquiry handler + branded emails |
| `deploy/deploy.php`, `deploy/modera.htaccess` | Secure deploy endpoint; managed `.htaccess` block (redirects, caching, security headers, CSP) |
| `scripts/package.mjs` / `deploy.mjs` / `serve.mjs` / `check.mjs` | First-install ZIP · push update · local preview · post-build checks |
| `src/data/media-library.json`, `docs/media-library.md` | Every image/video: Drive source, size, where used |
| `docs/compliance/ropa-gdpr-art30.md` | GDPR Art. 30 record of processing (EN) |
| `docs/compliance/data-security-procedure-he.md` | Israeli Data Security Regulations procedure (HE) |

## 4. Design

Aegean editorial / Apple-inspired: white canvas, ink `#0f1b2a`, bronze `#b8894f` / `#8a6436`, limestone surfaces; fonts Noto Serif Display + Inter Tight (+ Heebo / Noto Serif Hebrew), all self-hosted. Cinematic hero (film window expands on scroll), sticky 5-step process story, draggable sector rail, service list with image preview, layered parallax, glass panels, animated charts (cost €/m², villa timeline, budget split, tourism arrivals), comparison table, FAQ. Mobile quick-contact bar.

## 5. Hosting, domain, email

| Item | Detail |
|---|---|
| Hosting | Jetserver (Israel), cPanel user `sivaninv`, server `israel69.jetserver.net`, shared IP **81.218.79.204** |
| Document root | `/home/sivaninv/modera-group.com/` |
| Outside web root | `/home/sivaninv/.modera-leads/` (enquiries, marketing-consent register) · `/home/sivaninv/.modera-deploy/` (deploy backups, manifest) |
| Domain registrar / DNS | GoDaddy. A `@` → 81.218.79.204, CNAME `www` → modera-group.com; MX/SPF for mail set by owner (confirmed working). DMARC `p=quarantine`. |
| SSL | cPanel AutoSSL (valid). `.htaccess` forces HTTPS and non-www. |
| GoDaddy "Websites" placeholder | Should be deleted in GoDaddy; check A record stays 81.218.79.204 afterwards. |

## 6. Deployment

1. **First install (done):** `npm run package` → `release/modera-site.zip` uploaded and extracted in the document root via File Manager.
2. **Updates:** `MODERA_DEPLOY_TOKEN=… MODERA_RECAPTCHA_SECRET=… npm run deploy` builds and pushes over HTTPS in checksummed chunks to `https://modera-group.com/deploy.php`. Each deploy backs up the previous version (last 3 kept) and can be reverted with `npm run deploy -- rollback`; `npm run deploy -- status` shows the live version.
3. `deploy.php` stores only the **SHA-256 hash** of the token, answers 404 without it, refuses non-HTTPS, never overwrites `.htaccess` outside its managed block, `.user.ini`, `php.ini`, `.well-known`.
4. **Recipients override:** `MODERA_LEAD_RECIPIENTS="a@x.com,b@y.com"` at build time (keeps private inboxes out of git).

## 7. Contact form & emails

Flow: form (validated, accessible) → reCAPTCHA token → `POST /contact.php` (same-origin check, honeypot, 3-second time trap, 5/hour rate limit with salted hashed IP, no raw IPs stored) → stored as JSONL in `.modera-leads/` with consent record → branded email to team (reply / WhatsApp / call buttons, details, message, spam-check score, lead ID) → optional confirmation email to the client in their language → `generate_lead` dataLayer event.
Retention: enquiries 730 days, purged per record on each submission **and by monthly cron** (`php /home/sivaninv/modera-group.com/contact.php --purge`). Marketing opt-ins kept separately in `marketing-consents.jsonl` until withdrawn.

## 8. Privacy, cookies, accessibility (EU GDPR + Israel)

- **Consent manager:** categories Necessary · Preferences · Statistics · Marketing · External media. Equal "Accept all"/"Reject all", granular sheet, footer "Cookie settings", 12-month expiry, **CONSENT.version = 2**, Global Privacy Control honoured, withdrawal deletes stored items/Google cookies.
- **Nothing third-party before consent:** fonts self-hosted, Maps gated, GTM/GA gated, reCAPTCHA only on form interaction.
- **Verified live 2026-11-26:** 58 pages × 2 refusal scenarios → 0 external requests, 0 cookies, 0 Set-Cookie headers; after consent both GTM containers load and GA4 sends hits.
- **Pages:** privacy (GDPR + Israeli Privacy Protection Law incl. Amendment 13), cookies (table incl. `_ga`, `_gcl_au`, `_GRECAPTCHA`), accessibility statement (WCAG 2.1 AA / SI 5568 / EN 301 549), terms & legal notice — in 7 languages; privacy + accessibility also in Hebrew.
- **Accessibility:** panel (text size, contrast, stop motion, links, readable font, spacing, cursor), skip link, keyboard/focus management, video pause controls, accessible form errors. axe WCAG 2.1/2.2 AA: 0 violations on all pages; no horizontal scroll at 320px.
- **Security headers:** HSTS, CSP (self + Google Maps/GTM/GA4/Ads/reCAPTCHA/Meta pixel domains), Permissions-Policy, COOP, X-Frame-Options, nosniff, Referrer-Policy.

## 9. Analytics & anti-spam

| Item | Value |
|---|---|
| Google Tag Manager | `GTM-TDX9Z9HT`, `GTM-PFFK2R8T` (loaded only after Statistics/Marketing consent, Consent Mode v2) |
| GA4 measurement id (inside a container) | `G-Q4BX5FBSZP` |
| Conversion event | `generate_lead` (form_id, site_language, project_type — no personal data) |
| reCAPTCHA v3 site key (public) | `6Le-ziYuAAAAAHBWSdGev2zj7sGp4etOsznHvx3` — Google Cloud project `gen-lang-client-0758554285`, key display name "sivaninvestgroup.com" |
| reCAPTCHA rules | action `contact`, min score 0.5, hostname check; low score → rejected; no token → accepted & flagged |

## 10. Media

Source: client's Google Drive (folders: WhatsApp site photos & videos; AI portraits of Sivan; promo/aerial videos; Crete media library incl. King Solomon renderings, Chania building project, Chania photography). 44 images as WebP 1600/800 (never upscaled), hero film (18 s) and on-site clip built from company footage. Full catalogue with Drive file ids: `src/data/media-library.json`, `docs/media-library.md`.

## 11. Credentials inventory (names and where they live — values are NOT in git)

| Credential | Where it lives | Status |
|---|---|---|
| Deploy token (`MODERA_DEPLOY_TOKEN`) | Owner's password manager; server holds only its SHA-256 inside `deploy.php` | Rotated 2026-12-17 — new `deploy.php` must be uploaded (see open items) |
| reCAPTCHA secret (`MODERA_RECAPTCHA_SECRET`) | Google Cloud → Security → reCAPTCHA → key → "Secret key"; injected into the deployed `contact.php` only | Read from a screenshot; confirm exact value after domain is added |
| cPanel / Jetserver login | Owner | — |
| GoDaddy (DNS) login | Owner | — |
| Google Cloud / GA4 / GTM | Owner's Google account | — |
| Mailbox support@modera-group.com | cPanel Email Accounts | Working (confirmed by owner) |

## 12. Open items

1. **Upload new `deploy.php`** (token rotated because the old one was lost with a container change).
2. **reCAPTCHA:** add `modera-group.com` and `www.modera-group.com` to the key's domain list (currently only www.sivaninvestgroup.com); then run the end-to-end test. Recommended: a dedicated key for Modera.
3. **cPanel Cron** monthly: `php /home/sivaninv/modera-group.com/contact.php --purge`.
4. **Content:** real team members & photos (7 placeholders), Yiannis' surname, accessibility-coordinator name, real case studies for the 9 project cards.
5. **Rights:** confirm commercial licence for the Chania photography ("General" folder) and aerial videos.
6. **GA4:** data retention 14 months; check GTM consent settings; tell the developer before adding new third-party tags (CSP).
7. **Compliance doc placeholders:** security officer, Jetserver DPA, server-log retention, Drive/WhatsApp account types, Sivan Invest Group jurisdiction; lawyer review (budget field → security level).
8. Delete the GoDaddy "Launching soon" website.

## 13. Working on the project in a new session

```bash
git clone https://github.com/sivanmen/ruflo && cd ruflo && git checkout claude/loving-hawking-km9z02
cd sites/modera-group
npm run build && npm run check          # build + validate
npm run test:consent                    # headless check: no GTM/GA before consent, Consent Mode v2 order
npm run serve                           # preview at http://localhost:4173
MODERA_DEPLOY_TOKEN=… MODERA_RECAPTCHA_SECRET=… npm run deploy   # publish
```
