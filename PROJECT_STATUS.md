# TANEEN – Voice of Iraqi Honey: Project Status

> **Document Purpose:** Factual technical and security reference describing the current state of the **TANEEN** codebase as inspected on disk. No secrets, API keys, passwords, or private account identifiers are included in this document.
>
> **Backend Clarification:** This project does **not** use Supabase. Its actual and sole backend is **Firebase** (Firebase Authentication, Cloud Firestore Enterprise named database, and Firebase Storage).

---

## 1. Project Overview

- **Project Name:** TANEEN – Voice of Iraqi Honey (`طنين – صوت العسل العراقي` / `تەنین – دەنگی هەنگوینی عێراق`).
- **Mission & Purpose:** A trilingual Iraqi educational and scientific platform dedicated to raising awareness about honeybees, bee products, pollination ecology, laboratory honey quality standards, and the heritage of Iraqi honey.
- **Target Audience:** Iraqi beekeepers, students, researchers, farmers, educators, and consumers across Arabic, Kurdish, and English.
- **Content Integrity Policy:** Explicitly documented in `src/pages/AboutPage.tsx` and `src/data/encyclopediaStaticData.ts` — the platform avoids fabricating statistics or unverified regional production figures and separates scientific facts from marketing claims.
- **Visual Identity:**
  - Primary Honey Yellow: `#FCBD00` (hover `#E5AC00`)
  - Editorial Ink: `#1D1D1D` (muted `#4A4A4A` / `#525252`)
  - Paper White / Stone: `#FFFFFF` / `#FAF9F5` / `#FAF9F6`
  - Borders: crisp `#1D1D1D` (2px) and subtle `#E5E5E0` (1px)
  - Typography (`index.html`, `src/index.css`): `Readex Pro`, `Baloo Bhaijaan 2`, `Noto Sans Arabic` (Arabic/Kurdish), `Inter` and `Playfair Display` (English).

---

## 2. Technology Stack

| Layer | Technology / Package | Version (`package.json`) | Role in Project |
| :--- | :--- | :--- | :--- |
| **UI Framework** | `react`, `react-dom` | `^19.0.1` | SPA frontend rendering |
| **Language** | `typescript` | `^7.0.2` | Type checking (`tsc --noEmit`; note `strict` is not enabled in `tsconfig.json`) |
| **Build Tool** | `vite`, `@vitejs/plugin-react` | `^8.3.0`, `^6.1.1` | Frontend bundling, dev middleware, and asset copying (`vite.config.ts`) |
| **Styling** | `tailwindcss`, `@tailwindcss/vite` | `^4.3.3` | Utility-first CSS framework (`src/index.css`) |
| **Icons** | `lucide-react` | `^0.546.0` | UI icon library |
| **Server** | `express` | `^4.21.2` | Serves SPA build, dynamic SEO injection, `robots.txt`, `sitemap.xml` (`server.ts`) |
| **HTTP Security** | `helmet` | `^8.3.1` | CSP, COOP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, conditional HSTS |
| **Server Bundler / Runner** | `esbuild`, `tsx` | `^0.25.0`, `^4.21.0` | Bundles `server.ts` to `dist/server.mjs` and runs TS server in dev |
| **Backend SDK** | `firebase` | `^13.5.1` | Firebase Auth, Firestore, Storage, and opt-in App Check (`src/firebase.ts`) |
| **Env Loader** | `dotenv` | `^17.2.3` | Loads `.env` variables in `server.ts` |
| **Linting** | `eslint`, `@firebase/eslint-plugin-security-rules` | `^10.17.0`, `^0.0.2` | Lints `firestore.rules` and `eslint.config.mjs` |
| **Unused Dependency** | `@google/genai` | `^2.4.0` | Not imported in `src/` or `server.ts`; **kept unchanged** because `metadata.json` declares `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` and `.env.example` documents AI Studio runtime injection |
| **Package Manager** | Bun (`bun.lock`, `lockfileVersion: 2`) | Verified `1.5.0` | Primary lockfile in repository (`package-lock.json` is absent) |

**Backend Architecture:** Express serves the compiled Vite SPA (`dist/`) and injects dynamic SEO tags per route/locale. All authentication, database operations, and file uploads go directly from the browser client to Firebase using Firebase Security Rules for authorization.

---

## 3. Project Structure

> **Note:** The application lives inside a nested directory: `Taneen.iq-main/Taneen.iq-main/`.

| Path | Responsibility |
| :--- | :--- |
| `package.json`, `bun.lock` | Project scripts and dependency lockfile |
| `vite.config.ts` | React + Tailwind plugins, alias `@`, and `copy-unbundled-src-assets` build plugin copying `src/assets` to `dist/src/assets` |
| `tsconfig.json` | TypeScript config (`noEmit: true`, `moduleResolution: bundler`, `strict` not enabled) |
| `eslint.config.mjs` | ESLint config with `@firebase/eslint-plugin-security-rules` |
| `server.ts` | Express 4 server with Helmet, CSP, request-aware HSTS (`TRUST_PROXY`), `robots.txt`, `sitemap.xml`, dynamic SEO injection, escaped JSON-LD |
| `index.html` | HTML shell, Google Fonts preconnect/stylesheet, default OG/Twitter meta tags |
| `firebase.json` | Local Firebase rules & emulator config (Auth `9099`, Firestore `8080`, Storage `9199`, UI `4000`). **No `.firebaserc` exists.** |
| `firebase-applet-config.json` | Client Firebase configuration (named Enterprise Firestore DB + Storage bucket; `recaptchaSiteKey` currently empty) |
| `firebase-blueprint.json` | Entity schema specification for the 10 Firestore collections |
| `firestore.rules` | Firestore Security Rules (default-deny, schema validation, RBAC, PII isolation) |
| `storage.rules` | Firebase Storage Security Rules (default-deny, split `get`/`list`, MIME/size/name validation) |
| `security_spec.md` | Documented data invariants and "Dirty Dozen" attack payload spec |
| `scripts/set-admin-claim.mjs` | Standalone operator-only script template to grant/revoke `{ admin: true }` Custom Claim (never imported by frontend) |
| `src/firebase.ts` | Firebase app initialization, named Firestore DB, Auth, Storage, opt-in App Check, PII-free error helpers |
| `src/types.ts` | Shared TypeScript interfaces for all entities and routes |
| `src/App.tsx` | Route switcher wrapped in `ErrorBoundary`, `AuthProvider`, `LocaleRouterProvider`, with `React.lazy` for `AdminPage` |
| `src/contexts/AuthContext.tsx` | Google Sign-In state, Custom Claim + bootstrapped email + `/admins/{uid}` check, separate `adminCheckError` + `retryAdminCheck` |
| `src/contexts/LocaleContext.tsx` | Locale routing (`/ar`, `/ku`, `/en`), RTL/LTR direction, `localStorage` persistence |
| `src/data/assets.ts` | `TANEEN_IMAGES` (6 local images) and `TANEEN_BRAND` (5 local brand graphics) |
| `src/data/categories.ts` | System categories fallback, `resolveCategoryLabel`, `DEFAULT_HOME_SECTION_ORDER`, `normalizeSectionOrder` |
| `src/data/editorialContent.ts` | Static trilingual content for Bee World topics, Bee Products, Myth/Fact, and Glossary |
| `src/data/encyclopediaSchema.ts` | Domain and section definitions for the 4 encyclopedia domains |
| `src/data/encyclopediaStaticData.ts` | Static Iraqi Honey and Pollination copy + `buildStaticMigrationEntries` |
| `src/data/encyclopediaService.ts` | Firestore CRUD for `encyclopediaEntries`, `localStorage` cache, and one-time static importer |
| `src/data/firestoreService.ts` | Firestore CRUD for articles, categories, sources, videos, home settings, contact messages, `DeletableCollection`, YouTube URL parser |
| `src/data/storageService.ts` | Resumable uploads, draft `getBlob()` preview helper, metadata updates, paginated `findMediaAssetReferences`, safe deletion |
| `src/utils/imageOptimizer.ts` | Magic-byte validation, Canvas re-encoding (strips EXIF/GPS), WebP/JPEG compression (≤5 MB), safe unique filenames |
| `src/hooks/useEncyclopediaEntries.ts` | Fetches published encyclopedia entries per domain/locale |
| `src/i18n/translations.ts` | Trilingual UI dictionary (`ar`, `ku`, `en`) |
| `src/components/*` | `Header`, `Footer`, `Breadcrumb`, `EditorialImage`, `ErrorBoundary`, `PollinationDiagram`, `SeoHead`, `ShareButton`, `TaneenLogo` |
| `src/components/admin/*` | `ImageUploaderPanel`, `ImagesLibrarySection`, `MediaAssetPickerModal` |
| `src/pages/*` | Public pages: `HomePage`, `BeeWorldPage`, `BeeProductsPage`, `IraqiHoneyPage`, `PollinationPage`, `KnowledgePage`, `LibraryPage`, `ArticlesPage`, `ArticleDetailPage`, `AboutPage`, `ContactPage`, `PrivacyPage`, `NotFoundPage`, `AdminPage` |
| `src/pages/admin/*` | `ArticlesAdminTab`, `CategoriesSourcesTabs`, `EncyclopediaAdminTab`, `MediaHomeMessagesTabs` |

---

## 4. Completed Features

| Feature | Status | Key Files |
| :--- | :--- | :--- |
| Trilingual routing (`ar`/`ku`/`en`) with RTL/LTR switching | Implemented in code | `src/contexts/LocaleContext.tsx`, `src/i18n/translations.ts`, `server.ts` |
| Public Home Page with dynamic section ordering & Firestore settings fallback | Implemented & wired | `src/pages/HomePage.tsx`, `src/data/categories.ts`, `src/data/firestoreService.ts` |
| Bee World, Iraqi Honey, Pollination, Knowledge pages (Firestore-first with static fallback) | Implemented & wired | `src/pages/BeeWorldPage.tsx`, `IraqiHoneyPage.tsx`, `PollinationPage.tsx`, `KnowledgePage.tsx`, `src/hooks/useEncyclopediaEntries.ts` |
| Interactive Pollination SVG diagram | Implemented | `src/components/PollinationDiagram.tsx` |
| Articles listing, search, category filter, detail page with linked scientific sources | Implemented & wired | `src/pages/ArticlesPage.tsx`, `src/pages/ArticleDetailPage.tsx` |
| Media Library with YouTube modal embed & filtering | Implemented & wired | `src/pages/LibraryPage.tsx`, `src/data/firestoreService.ts` |
| Contact form with `trim()` validation, honeypot, timing/cooldown guard, Firestore PII write | Implemented & wired | `src/pages/ContactPage.tsx`, `src/data/firestoreService.ts` |
| Image optimization & upload pipeline (magic bytes, Canvas EXIF stripping, ≤5 MB, progress/cancel, orphan cleanup, safe delete) | Implemented & wired | `src/utils/imageOptimizer.ts`, `src/data/storageService.ts`, `src/components/admin/*` |
| Private draft image previews via authenticated `getBlob()` + `URL.revokeObjectURL()` | Implemented | `src/data/storageService.ts`, `src/components/admin/ImagesLibrarySection.tsx` |
| Express security hardening (Helmet 8, CSP, COOP, request-aware HSTS, `TRUST_PROXY`, escaped JSON-LD) | Verified via build & live HTTP probe | `server.ts`, `package.json` |
| Lazy-loaded Admin Portal bundle | Verified via `bun run build` (`AdminPage-*.js` split chunk) | `src/App.tsx`, `src/pages/AdminPage.tsx` |
| Destructive delete confirmations across all admin tabs | Implemented | `src/pages/admin/*.tsx`, `src/components/admin/ImagesLibrarySection.tsx` |

---

## 5. Admin Dashboard

Accessible at `/admin` (or `/{locale}/admin`), lazy-loaded and protected by Google Sign-In + server-side Firebase rules.

| Tab | Capabilities | Works in Code? | Gaps / Notes |
| :--- | :--- | :---: | :--- |
| **Encyclopedia** (`EncyclopediaAdminTab`) | Filter by domain/locale/section, create/edit/delete entries, link sources, pick cover image, one-time static content import (`Import Static`) | Yes | Minor double load on domain/locale change during save (`useEffect` + explicit `loadData`) |
| **Articles & Translations** (`ArticlesAdminTab`) | Create/edit/delete trilingual articles (`ar`/`ku`/`en` independent publish status), SEO fields, cover image picker, featured flag, link up to 10 sources | Yes | — |
| **Categories** (`CategoriesAdminTab`) | List, create (with duplicate `slug` check via state + `getDoc`), delete | Yes | No **edit/update** UI for existing categories |
| **Scientific Sources** (`SourcesAdminTab`) | List, create (`https://` enforced), delete | Yes | No **edit/update** UI for existing sources |
| **Media Library — Images** (`ImagesLibrarySection`) | Upload (gallery + mobile camera), compress/strip EXIF, search, preview (`getBlob()` for drafts), edit name/alt, copy URL (public only), reference-checked safe delete | Yes (code) | Requires Firebase Storage bucket initialized in Console |
| **Media Library — Videos** (`MediaAdminTab`) | List, create (validates YouTube URL via `extractYouTubeEmbedUrl`), delete | Yes | No **edit/update** UI for existing videos |
| **Home Page Settings** (`HomeSettingsTab`) | Edit trilingual hero title/subtitle, pick 3 home images, reorder 8 sections | Yes | No toggle to show/hide sections or edit other page sections |
| **Contact Inbox** (`MessagesAdminTab`) | View submissions, mark as `reviewed`, delete | Yes | No search/filter/pagination beyond `limit(50)` |
| **Bee Products** | — | **Missing** | `products` rules and types exist, but **no admin tab** exists |
| **Admin Users Management** | — | **Missing** | No UI to add/remove secondary admins in `/admins/{uid}` |

---

## 6. Firebase Integration

- **Authentication (`src/contexts/AuthContext.tsx`, `src/pages/AdminPage.tsx`):**
  - Google Sign-In only (`signInWithPopup` with `prompt: 'select_account'`).
  - No email/password sign-in and no password reset flow in code.
  - Session tracked via `onAuthStateChanged` and `signOut`.
  - Admin verification checks: (1) `emailVerified`, (2) Custom Claim `token.claims.admin === true`, (3) bootstrapped admin email fallback, (4) `/admins/{uid}` Firestore lookup (with separate `adminCheckError` + `Retry Verification` button on network failures).
- **Firestore Collections (`firestore.rules`, `firebase-blueprint.json`):**
  - Named Enterprise database configured in `firebase-applet-config.json` and passed explicitly in `src/firebase.ts`.
  - Collections: `admins`, `categories`, `sources`, `articles`, `videos`, `mediaAssets`, `encyclopediaEntries`, `products`, `siteSettings`, `contactMessages`.
- **Firebase Storage (`storage.rules`, `src/data/storageService.ts`):**
  - `media/public/{fileName}`: `allow get` public, `allow list` admin-only, `create`/`delete` admin-only, `update: if false`.
  - `media/drafts/{fileName}`: strictly admin-only for `read`/`create`/`delete`, `update: if false`.
  - Validates size (`> 0` and `<= 5 MB`), MIME (`image/jpeg`, `image/png`, `image/webp`), extension match, and rejects `..` in filenames.
- **Security Rules & Authorization:**
  - Global default-deny in both `firestore.rules` and `storage.rules`.
  - Dual-mode transition implemented for `isAdmin()`: Custom Claim `admin == true` **or** bootstrapped admin email (plus `/admins/{uid}` in Firestore).
- **Gaps / Unverified Items:**
  - `.firebaserc` is intentionally absent.
  - Live Firebase Console state (whether Storage is enabled, whether deployed rules match local files, whether Email/Password provider is disabled, and whether Firestore composite indexes exist) **cannot be verified locally**.
  - Composite indexes needed for `articles` (`isPublished` + `slug` + `{locale}.status`) and `encyclopediaEntries` (`domain` + `locale` + `isPublished`).

---

## 7. Content Management

| Content Type | Managed in Admin Dashboard? | Stored in Firestore? | Static Fallback in Code? |
| :--- | :---: | :---: | :---: |
| **Articles** | Yes (`ArticlesAdminTab`) | Yes (`articles`) | Empty state message |
| **Categories** | Create/Delete only | Yes (`categories`) | `SYSTEM_CATEGORIES` (`src/data/categories.ts`) |
| **Scientific Sources** | Create/Delete only | Yes (`sources`) | Hardcoded URLs in `editorialContent.ts` |
| **Bee World** | Yes (`EncyclopediaAdminTab`) | Yes (`encyclopediaEntries`) | `BEE_WORLD_TOPICS` (`src/data/editorialContent.ts`) |
| **Iraqi Honey** | Yes (`EncyclopediaAdminTab`) | Yes (`encyclopediaEntries`) | `IRAQI_HONEY_STATIC` (`src/data/encyclopediaStaticData.ts`) |
| **Pollination** | Yes (`EncyclopediaAdminTab`) | Yes (`encyclopediaEntries`) | `POLLINATION_STATIC` (`src/data/encyclopediaStaticData.ts`) |
| **Knowledge (Myth/Fact, Glossary, FAQ, Studies)** | Yes (`EncyclopediaAdminTab`) | Yes (`encyclopediaEntries`) | `MYTH_FACT_ITEMS`, `GLOSSARY_ITEMS` |
| **Bee Products** | **No** (no UI tab) | Rules/type ready (`products`), **not queried** by `BeeProductsPage.tsx` | **100% static** (`BEE_PRODUCTS_DATA`) |
| **Videos / Media Library** | Create/Delete only | Yes (`videos`) | Empty state message |
| **Images** | Full CRUD (`ImagesLibrarySection`) | Metadata in `mediaAssets`, bytes in Storage | `TANEEN_IMAGES`, `TANEEN_BRAND` (`/src/assets/`) |
| **Home Page Settings** | Hero text/images & section order | Yes (`siteSettings/home`) | `UI_DICT` + `TANEEN_IMAGES` |
| **UI Labels / About / Privacy** | **No** | No | **100% static** (`src/i18n/translations.ts`, `AboutPage.tsx`, `PrivacyPage.tsx`) |

---

## 8. Multilingual System

- **Supported Locales:** Arabic (`ar`, default), Kurdish Sorani (`ku`), English (`en`).
- **Directionality:** Automatic `rtl` for `ar` and `ku`, `ltr` for `en` (applied both server-side in `server.ts` and client-side in `LocaleContext.tsx`).
- **Routing:** Path-prefixed routes (`/ar/...`, `/ku/...`, `/en/...`) with `localStorage` persistence and `hreflang` alternates (`ar`, `ku`, `en`, `x-default`).
- **Translation Coverage:**
  - Static UI dictionary (`src/i18n/translations.ts`) and static editorial content cover all 3 languages.
  - Articles support independent `draft`/`published` status per language.
  - Encyclopedia entries are stored per single `locale`.
- **Gaps:**
  - Admin Dashboard UI (`AdminPage.tsx` and `src/pages/admin/*`) is primarily in English (with occasional Arabic messages in `storageService.ts` / `ImageUploaderPanel.tsx`).
  - No admin UI for editing global `UI_DICT` translations, `AboutPage`, or `PrivacyPage`.

---

## 9. SEO and Performance

- **Implemented:**
  - Dynamic SSR-style head tag injection in `server.ts` (`<html lang dir>`, `<title>`, `description`, `og:*`, `hreflang`, `canonical`, `Organization` JSON-LD with `<` escaped as `\u003c`).
  - Client-side head updates in `src/components/SeoHead.tsx` (uses safe `textContent` for JSON-LD).
  - Dynamic `/robots.txt` (disallowing `/admin`, `/{locale}/admin`, `Cache-Control: public, max-age=3600`) and dynamic `/sitemap.xml` querying published `articles` from the named Enterprise Firestore database via REST `runQuery` (5-minute TTL cache, deduplicated by slug, per-locale `hreflang` only for published translations, `<lastmod>` emitted only from actual `updatedAt`/`createdAt` timestamps, graceful static fallback with `no-store` on Firestore failure). Verified live: returns 30 unique static URLs (0 published articles currently exist in live DB), valid XML syntax, zero `/admin` or draft leaks.
  - Explicit static asset caching in `server.ts`: Vite hashed files directly in `/assets/*` served with `Cache-Control: public, max-age=31536000, immutable`; unbundled `/src/assets/*` served with `public, max-age=86400`; `index.html` and all SPA HTML responses served with `no-cache`.
  - Unknown routes return HTTP `404` with `<meta name="robots" content="noindex, nofollow" />`.
  - Code-split `AdminPage` chunk (`dist/assets/AdminPage-*.js`, ~88.4 kB / 20.7 kB gzip).
  - Lazy image loading (`loading="lazy"`) on non-hero images in `EditorialImage.tsx`.
  - `vite.config.ts` migrated from `__dirname` to `import.meta.dirname` — `bun run build` now produces zero `__dirname` warnings.
- **Needs Improvement:**
  - Main bundle `dist/assets/index-*.js` is ~1,046.9 kB (318 kB gzip) — exceeds Vite's 500 kB warning threshold (no route-level lazy loading for public pages or Firebase chunk splitting yet).
  - `server.ts` injects a generic homepage/locale title & description even on article detail routes (client `SeoHead.tsx` updates it after hydration).
  - `express.static(distDir)` can serve `dist/server.mjs` if requested directly (note for future cleanup; contains no secrets).
  - `APP_URL` must be set in production so `canonical`, `hreflang`, and `sitemap.xml` do not emit `http://localhost:3000`.

---

## 10. Security Review

- **Strengths:**
  - Default-deny rules in both `firestore.rules` and `storage.rules`.
  - Strict schema validation (`hasAll`, `hasOnly`, `affectedKeys().hasOnly()`, `request.time`, non-blank `\S` checks, email regex, full array element validation for `sourceIds`, `facts`, `sectionOrder`, `sections`).
  - PII isolation on `contactMessages` (public create only, admin read/update/delete).
  - Safe `mediaAssets` handling: URL restricted to project Firebase Storage host; draft images do not mint permanent `getDownloadURL()` tokens and are previewed via `getBlob()`.
  - `imageOptimizer.ts` validates magic bytes and always re-encodes via Canvas (stripping EXIF/GPS metadata).
  - Express hardened with `app.disable('x-powered-by')`, Helmet `8.3.1`, strict CSP (no `*`, no `'unsafe-eval'`, no prod `'unsafe-inline'`), `COOP: same-origin-allow-popups`, `X-Frame-Options: DENY` + `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, and request-aware HSTS + `upgrade-insecure-requests` (excluding `localhost`/`127.0.0.1`/`::1`).
  - PII-free error handling in `src/firebase.ts` and `ErrorBoundary.tsx`.
  - `.gitignore` excludes `.env*` (keeping `.env.example`), `*.key`, `*.pem`, `*service-account*.json`, `.firebase/`, and `firebase-debug*.log`.
- **Remaining Risks / Manual Items:**
  - **App Check not yet active:** Opt-in code exists in `src/firebase.ts`, but `recaptchaSiteKey` is empty; once enabled in Console, CSP in `server.ts` will need reCAPTCHA & App Check origins (`https://www.google.com`, `https://www.gstatic.com`, `https://content-firebaseappcheck.googleapis.com`).
  - **Contact form rate limiting:** Client-side honeypot/timing/cooldown guard reduces basic bots, but true server-side rate limiting requires App Check Enforcement or a backend endpoint.
  - **Bootstrapped admin email still hardcoded** in `src/firebase.ts`, `firestore.rules`, and `storage.rules` as a transition fallback until Custom Claims are assigned and verified.
  - **External image URLs vs CSP:** Admin forms accept arbitrary `https://` URLs, but `img-src` allows only `'self'`, `blob:`, `data:`, and the project's Firebase Storage host. External images from other domains will be blocked unless uploaded to Media Library.
  - **Unused `firebase-applet-config.json` tracked in repo** (Firebase web config is public by design, so the API key must be restricted via Google Cloud HTTP Referrer + API restrictions).
  - **No Audit Log collection** yet for tracking admin create/update/delete actions.
  - **Live Firebase Emulator tests** have not yet been executed (`firebase` CLI is not installed locally).

---

## 11. Current Development Status

| Area | Status | Notes |
| :--- | :---: | :--- |
| Public Trilingual Website & Design | ✅ Completed | All public pages implemented with RTL/LTR and static fallbacks |
| Express + Helmet + CSP + Request-Aware HSTS | ✅ Completed | Verified via `bun run build` and live HTTP/HTTPS probe |
| Lint (`tsc --noEmit` + `eslint firestore.rules`) & Build | ✅ Completed | Both pass with exit code 0 (`bun run lint`, `bun run build`) |
| Image Optimization, EXIF Stripping & Draft Privacy | ✅ Completed | Needs live browser + Storage bucket test |
| Paginated Image Reference Check (`findMediaAssetReferences`) | ✅ Completed | Uses cursor pagination (`orderBy(documentId())`) + exact path matching |
| Security Rules Hardening (`firestore.rules`, `storage.rules`) | ✅ Completed | Local files hardened; **not yet deployed or emulator-tested** |
| App Check Integration | 🟡 Partially Completed | Opt-in code added in `src/firebase.ts`; needs site key, CSP update, and Console rollout |
| Contact Form Anti-Spam | 🟡 Partially Completed | Validation + honeypot + cooldown in place; no server-side rate limit yet |
| Admin Dashboard (Edit UIs for Categories, Sources, Videos) | 🟡 Partially Completed | Create/delete work; edit UIs missing |
| Admin Custom Claims Transition | 🟡 Partially Completed | Rules, `AuthContext`, and `scripts/set-admin-claim.mjs` ready; claim not yet assigned |
| Bee Products Firestore Integration & Admin Tab | 🔴 Not Implemented | Rules/types exist; page still uses static data only |
| Admin Users Management UI & Audit Log | 🔴 Not Implemented | No UI to manage `/admins/{uid}` or view mutation history |
| Dynamic Article URLs in `sitemap.xml` | ✅ Completed | Queries named Enterprise Firestore DB via REST `runQuery` with caching, deduplication, real `lastmod`, and static fallback; XML validated live & with mocked outages/articles |
| Explicit Static Asset Cache Headers | ✅ Completed | Verified live: hashed `/assets/*` immutable, `/src/assets/*` 1 day, HTML `no-cache`, `/robots.txt` 1 hour |
| `vite.config.ts` `import.meta.dirname` Cleanup | ✅ Completed | Verified `bun run build` emits zero `__dirname` warnings |
| Live Firebase Storage, Auth, Composite Indexes & Console Audit | ⚠️ Needs Verification | Requires direct inspection in Firebase / Google Cloud Console |
| Firebase Emulator Automated Rule Tests | ⚠️ Needs Verification | `firebase` CLI not installed in this environment |

---

## 12. Remaining Tasks (Prioritized)

### Priority 1 — Pre-Launch Blockers (Manual & Operational)
1. **Verify Firebase Console configuration** (Storage initialized & Blaze tier reviewed, Email/Password provider disabled, Authorized Domains restricted to production, Google Admin account 2FA enabled).
2. **Restrict Firebase Web API Key** in Google Cloud Console (HTTP Referrers + allowed APIs only).
3. **Create required Firestore Composite Indexes** (`articles` and `encyclopediaEntries` queries).
4. **Deploy verified `firestore.rules` and `storage.rules`** (after running Firebase Emulator tests against them) and confirm parity with local files.
5. **Configure production environment variables** (`NODE_ENV=production`, `APP_URL=https://<domain>`, `TRUST_PROXY=1` or `loopback` if behind a proxy).

### Priority 2 — Security Completion
6. **Assign Custom Claim `{ admin: true }`** using `scripts/set-admin-claim.mjs` from a trusted environment (never commit service account keys); test Firestore + Storage access for primary and secondary admins; later remove hardcoded email fallback.
7. **Enable Firebase App Check (Monitor → Enforce):** generate reCAPTCHA v3 site key, add it to config, add reCAPTCHA/App Check origins to CSP in `server.ts`, verify tokens in Console, then enforce.
8. **Verify live Firestore image URLs** do not reference blocked external domains outside Firebase Storage.

### Priority 3 — Admin & Content Completeness
9. Add **edit/update** forms to `CategoriesAdminTab`, `SourcesAdminTab`, and `MediaAdminTab` (videos).
10. Implement **Bee Products Admin Tab** and wire `BeeProductsPage.tsx` to Firestore `products` (with static fallback).
11. Consider adding **Admin Users Management** UI (or keep managed via operator script) and an **Audit Log** collection if multi-admin editing is planned.
12. Eliminate minor double-fetch in `EncyclopediaAdminTab.tsx` on save.

### Priority 4 — SEO & Performance Optimization
13. Add route-level `React.lazy` code splitting for public pages / Firebase chunks to reduce the ~1 MB main bundle.
14. Include published Firestore article URLs in `/sitemap.xml`.
15. Migrate `__dirname` in `vite.config.ts` to `import.meta.dirname`.
16. Remove unused `@google/genai` dependency and `GEMINI_API_KEY` from `.env.example` (if AI features are not planned).

---

## 13. Recommended Development Roadmap

1. **Phase 1 — Technical Verification & Cleanup:** Run Firebase Emulator tests, verify live Console settings/indexes, remove unused `@google/genai` if unneeded, fix `vite.config.ts` `__dirname` warning.
2. **Phase 2 — Security Rollout:** Assign Custom Claims via `scripts/set-admin-claim.mjs`, restrict API Key, deploy `firestore.rules` & `storage.rules`, enable App Check in Monitor mode then Enforce (updating CSP accordingly).
3. **Phase 3 — Admin Dashboard Enhancements:** Add edit forms for Categories, Sources, and Videos; improve Contact Inbox filtering/pagination; add optional Audit Log.
4. **Phase 4 — Products & Media Management:** Build Bee Products admin tab and connect `BeeProductsPage.tsx` to Firestore; resolve any external image URLs by uploading to Media Library.
5. **Phase 5 — Static-to-Firestore Content Migration:** Use the existing `Import Static` tool in `EncyclopediaAdminTab` to populate and verify all 4 domains across `ar`, `ku`, and `en`.
6. **Phase 6 — Home Settings & Translations:** Expand Home Settings if section visibility toggles or editable `About`/`Privacy`/`UI_DICT` copy are needed.
7. **Phase 7 — SEO & Performance:** Split main JS bundle, add published articles to `sitemap.xml`, and verify JSON-LD and meta tags on live URLs.
8. **Phase 8 — Production Launch & Domain:** Configure `APP_URL`, `TRUST_PROXY`, HTTPS, Authorized Domains, and Root Directory (`Taneen.iq-main/Taneen.iq-main`).

---

## 14. How to Run the Project

### Prerequisites
- **Node.js 22+** (required by `helmet@^8.3.1` and `@types/node@^22.14.0`).
- **Bun 1.2+** (existing `bun.lock` is `lockfileVersion: 2`).

### Environment Variables (`.env`)
Do **not** commit `.env`. Refer to `.env.example` (no secrets included here):
- `APP_URL` — Public base URL used for `canonical`, `hreflang`, `robots.txt`, and `sitemap.xml` (defaults to `http://localhost:3000`).
- `PORT` — Server port (defaults to `3000`).
- `NODE_ENV` — `development` or `production`.
- `TRUST_PROXY` — Set to `1` (hop count) or `loopback` **only** when deployed behind a trusted reverse proxy. Never set to `true`.
- `VITE_FIREBASE_RECAPTCHA_SITE_KEY` — Optional public reCAPTCHA v3 site key for App Check.
- `VITE_APPCHECK_DEBUG` — Set to `true` in local dev only if debugging App Check.
- `GEMINI_API_KEY` — Currently listed in `.env.example` but unused by the codebase.

### Commands
```bash
cd Taneen.iq-main/Taneen.iq-main

# Install dependencies (matches bun.lock)
bun install

# Type-check and lint Firestore security rules
bun run lint

# Run development server (Express + Vite HMR)
bun run dev

# Build production client (dist/) and server bundle (dist/server.mjs)
bun run build

# Run production server
NODE_ENV=production APP_URL=https://<your-domain> TRUST_PROXY=1 bun run start
```

---

## 15. Final Assessment

- **Where the project stands:** TANEEN has a solid, well-structured trilingual frontend, a hardened Express 4 + Helmet 8 server, a mature image optimization/upload pipeline, and strong default-deny Firebase Security Rules. Both `bun run lint` and `bun run build` pass, and live HTTP/HTTPS header & SEO route probes against `dist/server.mjs` pass.
- **What is ready:** Public browsing across all sections (with static fallbacks), Express security headers & HSTS logic, lazy-loaded Admin Portal, and local hardened rules.
- **What blocks immediate production launch:**
  1. Verifying live Firebase Console setup (Storage activation, composite indexes, deployed rules parity, disabling unused Email/Password auth, API key restrictions, admin 2FA).
  2. Configuring production environment variables (`APP_URL`, `TRUST_PROXY`) and hosting Root Directory.
  3. Running end-to-end tests in a browser against Firebase (Google Sign-In, Storage upload/delete, contact submission, CSP console check) and Emulator rule tests.
- **Most important next steps:** Complete the Firebase Console checklist, run the Firebase Emulator suite using the new `firebase.json`, test all user roles in a real browser, assign `{ admin: true }` via `scripts/set-admin-claim.mjs`, and roll out App Check in Monitor mode before public launch.
