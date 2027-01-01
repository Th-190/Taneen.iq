# TANEEN – Voice of Iraqi Honey: Public Launch Readiness Audit

> **Platform Direction:** TANEEN is strictly a **trilingual educational, scientific, and awareness platform** covering Iraqi honey, honeybees, bee products, pollination, and beekeeping. It is **not** an e-commerce website (no shopping cart, checkout, payments, commercial ordering, pricing, or inventory).
>
> **Scope:** Read-only launch readiness audit derived from local repository files and `PROJECT_STATUS.md`. No application files were modified, no Firebase settings or data were changed, nothing was deployed, and no credentials or private identifiers are included.

---

## 1. Executive Summary

- **Overall Readiness:** **Near-Ready for Controlled Launch** — the public trilingual website, Express security hardening, image optimization pipeline, and local Firebase Security Rules are complete and build cleanly (`bun run lint` and `bun run build` both exit `0`).
- **What Works Today:** Complete public browsing across Arabic (`ar`), Kurdish (`ku`), and English (`en`) with RTL/LTR support, static scientific fallbacks, lazy-loaded Admin Portal, Helmet 8 + CSP + request-aware HSTS, and PII-isolated contact submissions.
- **Primary Launch Blockers:** All remaining blockers are **operational / Firebase Console verification items** rather than broken application code: confirming live Storage activation, verifying deployed rules parity, creating Firestore composite indexes, restricting the Firebase Web API key, enabling 2FA on admin accounts, setting production environment variables (`APP_URL`, `TRUST_PROXY`), and running live browser smoke tests.

---

## 2. Public Visitor Experience

| Finding | Status | Priority | Relevant Files | Explanation |
| :--- | :---: | :---: | :--- | :--- |
| Homepage clarity & dynamic section order | Completed | Medium | `src/pages/HomePage.tsx`, `src/data/categories.ts` | Clear editorial sections with Firestore `siteSettings/home` overrides and static defaults. |
| Navigation & page structure | Completed | Medium | `src/App.tsx`, `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/contexts/LocaleContext.tsx` | Clean path-prefixed routes across all educational sections with breadcrumb support (`src/components/Breadcrumb.tsx`). |
| Mobile & tablet responsiveness | Needs Verification | Medium | `src/pages/HomePage.tsx`, `src/pages/BeeWorldPage.tsx`, `src/pages/BeeProductsPage.tsx` | Tailwind responsive grids and horizontal scrollable mobile tab rails are implemented; requires visual QA on real devices. |
| Arabic, Kurdish, and English experience | Completed | High | `src/i18n/translations.ts`, `src/contexts/LocaleContext.tsx` | Complete trilingual public UI dictionary and static editorial content with `localStorage` locale persistence. |
| RTL/LTR correctness | Completed | High | `server.ts`, `src/contexts/LocaleContext.tsx`, `src/index.css` | Server and client both set `lang` and `dir` (`rtl` for `ar`/`ku`, `ltr` for `en`). |
| Loading, empty, and error states | Completed | Medium | `src/components/ErrorBoundary.tsx`, `src/pages/ArticlesPage.tsx`, `src/pages/LibraryPage.tsx`, `src/pages/ArticleDetailPage.tsx` | Friendly empty states, loading indicators, and PII-free error boundary fallback implemented. |
| 404 page & HTTP 404 status | Completed | Medium | `server.ts`, `src/pages/NotFoundPage.tsx` | Unknown routes return HTTP `404` with `<meta name="robots" content="noindex, nofollow" />`. |

---

## 3. Educational Content

| Finding | Status | Priority | Relevant Files | Explanation |
| :--- | :---: | :---: | :--- | :--- |
| Articles & linked scientific references | Completed | High | `src/pages/ArticlesPage.tsx`, `src/pages/ArticleDetailPage.tsx`, `src/data/firestoreService.ts` | Public queries filter strictly to `isPublished == true` and `{locale}.status == 'published'`, displaying linked scientific sources. |
| Iraqi honey dossier | Completed | High | `src/pages/IraqiHoneyPage.tsx`, `src/data/encyclopediaStaticData.ts` | Covers Mesopotamian heritage, lab quality standards, storage guidance, and admin-managed flora/stories spaces. |
| Bee products encyclopedia | Partially Completed | Medium | `src/pages/BeeProductsPage.tsx`, `src/data/editorialContent.ts` | All 5 products display rich static trilingual content with safety notes (no pricing/e-commerce), but page is **not wired** to Firestore `products`. |
| Pollination information & interactive diagram | Completed | Medium | `src/pages/PollinationPage.tsx`, `src/components/PollinationDiagram.tsx` | Interactive 4-stage SVG diagram with Firestore-backed cards and static fallback. |
| Knowledge & awareness (Myth/Fact, Glossary) | Completed | Medium | `src/pages/KnowledgePage.tsx` | Interactive Myth/Fact cards, Glossary, plus optional Firestore sections (`did-you-know`, `faq`, `studies`). |
| Videos & educational media | Completed | Medium | `src/pages/LibraryPage.tsx`, `src/data/firestoreService.ts` | YouTube modal embed with strict `extractYouTubeEmbedUrl` parsing and type/language filtering. |
| Published vs draft visibility | Completed | Critical | `firestore.rules`, `storage.rules`, `src/data/firestoreService.ts` | Enforced server-side in Security Rules (`isPublished == true || isAdmin()`, `visibility == 'public' || isAdmin()`). |

---

## 4. Content Management

| Finding | Status | Priority | Relevant Files | Explanation |
| :--- | :---: | :---: | :--- | :--- |
| Publish & unpublish articles per language | Completed | High | `src/pages/admin/ArticlesAdminTab.tsx` | Independent `draft`/`published` status for `ar`, `ku`, and `en`, plus `featured` toggle. |
| Manage encyclopedia entries & static import | Completed | High | `src/pages/admin/EncyclopediaAdminTab.tsx`, `src/data/encyclopediaService.ts` | Full CRUD + non-destructive `Import Static` migration helper. |
| Manage images (upload/edit/safe delete) | Completed | High | `src/components/admin/ImagesLibrarySection.tsx`, `src/components/admin/ImageUploaderPanel.tsx`, `src/data/storageService.ts` | Full lifecycle with EXIF stripping, magic-byte validation, draft `getBlob()` previews, and paginated reference-checked deletion. |
| Manage videos, categories, & scientific sources | Partially Completed | Medium | `src/pages/admin/CategoriesSourcesTabs.tsx`, `src/pages/admin/MediaHomeMessagesTabs.tsx` | Create and delete are implemented; **edit/update forms are missing** for existing categories, sources, and videos. |
| Update homepage hero & section order | Completed | Medium | `src/pages/admin/MediaHomeMessagesTabs.tsx` | Edits trilingual hero title/subtitle, 3 imagery slots, and orders the 8 homepage sections. |
| Manage Bee Products & global UI translations | Missing | Low | `src/pages/BeeProductsPage.tsx`, `src/i18n/translations.ts`, `src/pages/AboutPage.tsx`, `src/pages/PrivacyPage.tsx` | Bee products, UI labels, About, and Privacy pages remain hardcoded in source code. |

---

## 5. SEO and Discoverability

| Finding | Status | Priority | Relevant Files | Explanation |
| :--- | :---: | :---: | :--- | :--- |
| Page titles & meta descriptions | Completed | High | `server.ts`, `src/components/SeoHead.tsx`, `index.html` | Dynamic locale-aware `<title>` and `<meta name="description">` injected server-side and updated client-side. |
| Canonical URLs & `hreflang` | Completed | High | `server.ts`, `src/components/SeoHead.tsx` | Emits `canonical` and `hreflang` alternates (`ar`, `ku`, `en`, `x-default`). **Requires `APP_URL` in production.** |
| `robots.txt` & `sitemap.xml` | Completed | High | `server.ts` | Disallows `/admin` routes (`Cache-Control: public, max-age=3600`) and generates valid multilingual XML sitemap with `xhtml:link` alternates (`x-default` included). |
| Dynamic article indexing in `sitemap.xml` | Completed | Medium | `server.ts` | Queries published `articles` from named Enterprise Firestore DB via REST `runQuery` (5-min cache, deduplicated by slug, real `lastmod` only, published-locale `hreflang` only, static fallback with `no-store`). Verified live & via simulated outage/mock tests. |
| Open Graph & social sharing | Completed | Medium | `server.ts`, `src/components/SeoHead.tsx`, `src/components/ShareButton.tsx` | `og:title`, `og:description`, `og:url`, `og:locale`, `twitter:card`, and native Web Share / clipboard fallback. |
| Structured data (JSON-LD) | Completed | Medium | `server.ts`, `src/components/SeoHead.tsx` | Escaped `Organization` JSON-LD (`\u003c`) server-side and `Article` JSON-LD client-side via `textContent`. |

---

## 6. Performance

| Finding | Status | Priority | Relevant Files | Explanation |
| :--- | :---: | :---: | :--- | :--- |
| Image optimization & EXIF stripping | Completed | High | `src/utils/imageOptimizer.ts` | Compresses/re-encodes uploads via Canvas (WebP/JPEG, ≤1600px, ≤5 MB), stripping EXIF/GPS metadata. |
| Lazy loading (images & Admin bundle) | Completed | Medium | `src/components/EditorialImage.tsx`, `src/App.tsx` | Non-priority images use `loading="lazy"`; `AdminPage` is split into its own chunk (`~88.4 kB`, `~20.7 kB` gzip). |
| Main JavaScript bundle size | Partially Completed | Medium | `src/App.tsx`, `vite.config.ts` | `dist/assets/index-*.js` is ~1,046.9 kB (~318 kB gzip), exceeding Vite's 500 kB warning threshold. Route-level splitting for public pages and Firebase chunks can improve initial load. |
| Caching headers for static assets | Completed | Low | `server.ts`, `src/data/storageService.ts` | Verified live: hashed files directly in `/assets/*` send `public, max-age=31536000, immutable`; unbundled `/src/assets/*` sends `public, max-age=86400`; `index.html` and SPA HTML send `no-cache`; `/robots.txt` sends `public, max-age=3600`. |
| Core Web Vitals & mobile performance | Needs Verification | Medium | `index.html`, `src/index.css` | Requires live Lighthouse / Web Vitals testing after deployment on a real mobile network. |

---

## 7. Security and Reliability

| Finding | Status | Priority | Relevant Files | Explanation |
| :--- | :---: | :---: | :--- | :--- |
| Public vs admin authorization (server-side) | Completed | Critical | `firestore.rules`, `storage.rules`, `src/contexts/AuthContext.tsx` | Default-deny rules enforce RBAC on Firestore and Storage; client checks are UX-only. |
| Express security headers & request-aware HSTS | Completed | Critical | `server.ts`, `package.json` | Helmet `8.3.1`, strict CSP (no `*`, no `unsafe-eval`, no prod `unsafe-inline`), COOP `same-origin-allow-popups`, `X-Frame-Options: DENY`, `nosniff`, and request-aware HSTS + `upgrade-insecure-requests`. Verified by live HTTP probe. |
| Draft image privacy | Completed | High | `src/data/storageService.ts`, `src/components/admin/ImagesLibrarySection.tsx`, `storage.rules` | Drafts do not mint permanent public URLs; previews use authenticated `getBlob()` with `URL.revokeObjectURL()`. |
| Contact form spam protection | Partially Completed | High | `src/pages/ContactPage.tsx`, `src/firebase.ts` | Client `trim()` validation, honeypot, and cooldown exist; Firestore rules enforce non-blank `\S` checks. **App Check / server-side rate limiting is not yet active.** |
| Firebase App Check | Partially Completed | High | `src/firebase.ts`, `firebase-applet-config.json`, `server.ts` | Opt-in `initializeAppCheck` code is ready, but `recaptchaSiteKey` is empty and reCAPTCHA/App Check CSP origins are not yet added. |
| PII-free error handling | Completed | Medium | `src/firebase.ts`, `src/components/ErrorBoundary.tsx` | User UID, email, and provider info are stripped from thrown/displayed errors; technical details logged in dev only. |
| External image URLs vs CSP | Needs Verification | Medium | `server.ts`, `src/pages/admin/*.tsx` | Admin forms accept any `https://` URL, but `img-src` allows only `'self'`, `blob:`, `data:`, and Firebase Storage. Any external images in live Firestore will be blocked. |

---

## 8. Deployment Readiness

| Finding | Status | Priority | Relevant Files | Explanation |
| :--- | :---: | :---: | :--- | :--- |
| Production build & lint | Completed | Critical | `package.json`, `vite.config.ts`, `server.ts` | `bun run lint` and `bun run build` both succeed (`dist/` + `dist/server.mjs`). |
| Express hosting & Node 22+ | Needs Verification | Critical | `package.json`, `server.ts` | Helmet `8.3.1` requires Node.js 22+. Hosting Root Directory must be set to `Taneen.iq-main/Taneen.iq-main`. |
| Production environment variables | Requires Manual Action | Critical | `server.ts`, `.env.example` | Set `NODE_ENV=production`, `APP_URL=https://<domain>`, and `TRUST_PROXY=<1|loopback>` (never `true`). |
| Domain & HTTPS | Requires Manual Action | Critical | `server.ts` | Required for HSTS, `upgrade-insecure-requests`, Google Sign-In authorized domains, and valid SEO canonical URLs. |
| Logging, monitoring & backups | Missing | Medium | `server.ts`, Firebase Console | No external error monitoring/uptime alert configured; Firestore automated backups/PITR status must be verified in Console. |

---

## 9. Critical Launch Blockers

1. **Firebase Console Parity:** Confirm Storage bucket is active (no 404), Email/Password auth is disabled (if unused), live `firestore.rules` and `storage.rules` match local files, and composite indexes exist.
2. **API Key & Admin Security:** Restrict the Firebase Web API key (HTTP referrers + API allowlist) and confirm 2FA/MFA is enabled on all admin Google accounts.
3. **Production Environment Configuration:** Set `NODE_ENV=production`, `APP_URL=https://<domain>`, and `TRUST_PROXY` (`1` or `loopback`) on the Node 22+ host, with Root Directory `Taneen.iq-main/Taneen.iq-main`.
4. **Live Browser Smoke Test:** Verify Google Sign-In, Firestore reads/writes, Storage upload/delete, YouTube embeds, and zero CSP errors in DevTools Console on the live build.

---

## 10. Prioritized Implementation Roadmap

1. **Immediate (Before Launch):** Complete manual Firebase Console checks, create composite indexes, deploy hardened rules, restrict API key, set production env vars, run live smoke tests.
2. **Short-Term (Post-Launch Security):** Assign `{ admin: true }` Custom Claim via `scripts/set-admin-claim.mjs`; enable App Check in **Monitor** mode (adding reCAPTCHA/App Check CSP origins), then **Enforce**.
3. **Medium-Term (Admin & Content):** Add edit forms for Categories, Sources, and Videos; connect `BeeProductsPage.tsx` to Firestore with an admin tab; add published articles to `sitemap.xml`.
4. **Long-Term (Performance & Polish):** Code-split public routes and Firebase chunks to shrink the main bundle; remove unused `@google/genai` dependency; add explicit cache headers for hashed assets; migrate `vite.config.ts` `__dirname` to `import.meta.dirname`.

---

## 11. Manual Checks Requiring External Console Access

- **Firebase Console → Authentication:** Verify Google enabled, Email/Password disabled (after checking Users), Authorized Domains limited to production (+ `localhost` only if needed).
- **Firebase Console → Firestore Database:** Confirm named database `ai-studio-1f11864e-9b2c-47a3-b929-9d9da34275dc`, verify composite indexes (`articles`, `encyclopediaEntries`), compare live Rules with local `firestore.rules`, verify backup schedule, inspect live image URLs for external domains.
- **Firebase Console → Storage:** Confirm bucket is initialized and active, compare live Rules with local `storage.rules`.
- **Google Cloud Console → Credentials:** Apply HTTP referrer and API restrictions to the Firebase Web API key.
- **Google Account Security:** Confirm 2-Step Verification (2FA/MFA) is ON for all admin accounts.

---

## 12. Final Launch Checklist

- [ ] `bun run lint` and `bun run build` pass on release commit.
- [ ] Firebase Storage bucket active and rules verified against `storage.rules`.
- [ ] Firestore named database composite indexes enabled and rules verified against `firestore.rules`.
- [ ] Google Sign-In works on production domain; Email/Password disabled if unused; admin 2FA enabled.
- [ ] Firebase Web API key restricted to production domain and required APIs only.
- [ ] `NODE_ENV=production`, `APP_URL=https://<domain>`, and `TRUST_PROXY` configured on Node 22+ host.
- [ ] Live check confirms `/ar`, `/ku`, `/en`, `/robots.txt`, `/sitemap.xml`, 404 status, JSON-LD, YouTube embed, Google Fonts, and contact form work with zero CSP errors.
- [ ] Confirm zero e-commerce elements (cart, checkout, pricing, payments) exist anywhere on the site.
- [ ] Confirm `HSTS` is sent on production HTTPS and **not** sent on `localhost` HTTP.
