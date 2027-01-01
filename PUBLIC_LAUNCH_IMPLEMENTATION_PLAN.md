# TANEEN – Voice of Iraqi Honey: Public Launch Implementation Plan

> **Source Documents:** `PROJECT_STATUS.md` and `PUBLIC_LAUNCH_READINESS.md`.
>
> **Scope & Restrictions:** TANEEN is strictly a **trilingual educational and awareness platform** (no e-commerce, cart, checkout, payments, pricing, or inventory). Firebase remains the sole backend (no Supabase migration). The approved visual identity is preserved. No application files were modified and nothing was deployed to produce this plan.

---

## 1. Workstream Separation

| Workstream | Owner / Environment | Includes |
| :--- | :--- | :--- |
| **A. Code Changes** | Repository (`Taneen.iq-main/Taneen.iq-main`) | Dynamic sitemap, bundle splitting, static asset cache headers, App Check CSP origins, `vite.config.ts` warning cleanup, admin edit forms, Bee Products CMS wiring, unused dependency removal |
| **B. Firebase Console Actions** | Firebase / Google Cloud Console | Auth provider check (disable Email/Password if unused), Authorized Domains, admin 2FA, Storage bucket activation, composite indexes, rules deployment, API key restrictions, Custom Claims assignment, App Check (Monitor → Enforce), backups |
| **C. Hosting & Domain Actions** | Hosting Provider / DNS | Node.js 22+, Root Directory (`Taneen.iq-main/Taneen.iq-main`), `NODE_ENV=production`, `APP_URL=https://<domain>`, `TRUST_PROXY=<1|loopback>`, HTTPS certificate, uptime/error monitoring |

---

## 2. Independent Implementation Phases (Visitor-Facing First)

### Phase 1: Dynamic SEO & Visitor Performance Quick Wins
*Focus: Immediate improvements for public visitors and search engines with minimal regression risk.*

- **Tasks:**
  1. **Dynamic article URLs in `/sitemap.xml`** (`server.ts`) — fetch published articles (or expose a safe public sitemap source) with `hreflang` alternates.
  2. **Explicit cache headers for hashed `/assets/*`** (`server.ts`) — add immutable caching for Vite's hashed output while keeping `index.html` uncached (`no-cache`).
  3. **Migrate `__dirname` to `import.meta.dirname`** (`vite.config.ts`) — clears future Vite 8+ warning.
  4. **Remove unused `@google/genai` & `GEMINI_API_KEY`** (`package.json`, `.env.example`, `bun.lock`) if AI features are not planned.
- **Files to Modify:** `server.ts`, `vite.config.ts`, `package.json`, `.env.example`, `bun.lock` (via `bun install`).
- **Dependencies:** None (can start immediately).
- **Caution / Risk:** Medium on `server.ts` sitemap caching — ensure failed Firestore reads never crash `/sitemap.xml` (gracefully fall back to static routes).
- **Acceptance Criteria:**
  - `/sitemap.xml` returns HTTP `200` with valid XML including static and published article URLs.
  - `/assets/*.js` and `/assets/*.css` serve `Cache-Control: public, max-age=31536000, immutable`; `index.html` is not immutably cached.
  - `bun run lint` and `bun run build` pass with zero `__dirname` warnings.
- **Testing:** `bun run lint`, `bun run build`, and local HTTP probe of `/sitemap.xml`, `/robots.txt`, `/ar`, and hashed asset headers.

---

### Phase 2: Public Bundle Code Splitting
*Focus: Faster initial mobile load for public visitors.*

- **Tasks:**
  1. Lazy-load secondary public pages (`BeeWorldPage`, `BeeProductsPage`, `IraqiHoneyPage`, `PollinationPage`, `KnowledgePage`, `LibraryPage`, `ArticlesPage`, `ArticleDetailPage`, `AboutPage`, `ContactPage`, `PrivacyPage`) using `React.lazy` + `Suspense`.
  2. Evaluate manual/Rolldown chunk splitting for `firebase` and `lucide-react` in `vite.config.ts`.
- **Files to Modify:** `src/App.tsx`, `vite.config.ts`.
- **Dependencies:** Best done after Phase 1 (`vite.config.ts`).
- **Caution / Risk:** Low-Medium — verify `Suspense` fallback does not cause layout shift or flash on route transitions, and confirm `AdminPage` stays in its own lazy chunk.
- **Acceptance Criteria:**
  - Main JS chunk drops significantly below the current `~1,046.9 kB` (`~318 kB` gzip).
  - All 3 locales (`ar`/`ku`/`en`) navigate smoothly across every route without console errors.
- **Testing:** `bun run build` (inspect chunk sizes), `bun run lint`, manual navigation test across all routes in dev/preview.

---

### Phase 3: App Check CSP & Production Readiness Code Hook
*Focus: Prepare the codebase for App Check rollout without breaking current visitors.*

- **Tasks:**
  1. Add reCAPTCHA v3 and Firebase App Check origins (`https://www.google.com`, `https://www.gstatic.com`, `https://content-firebaseappcheck.googleapis.com`) to CSP in `server.ts` **only** once App Check site key is configured (or gated on env variable).
  2. Verify no CSP errors occur when App Check is enabled in **Monitor** mode.
- **Files to Modify:** `server.ts`, `firebase-applet-config.json` (or `VITE_FIREBASE_RECAPTCHA_SITE_KEY` env var — no secrets).
- **Dependencies:** Requires **Firebase Console Action**: register reCAPTCHA v3 site key and enable App Check in Monitor mode first.
- **Caution / Risk:** **High** if enforced prematurely — **never** enable **Enforce** in Firebase Console until valid tokens are verified in Monitor mode for both public visitors and admin uploads.
- **Acceptance Criteria:**
  - Public contact form, article reads, and admin uploads succeed with App Check active in Monitor mode.
  - Zero CSP violations in browser DevTools Console.
- **Testing:** Live browser test with DevTools Console/Network tabs on production-like HTTPS build.

---

### Phase 4: Admin Edit Workflows (Categories, Sources, Videos)
*Focus: Eliminate delete-and-recreate friction for content editors.*

- **Tasks:**
  1. Add inline **edit/update** forms for existing items in `CategoriesAdminTab`, `SourcesAdminTab`, and `MediaAdminTab` (videos), preserving immutable `createdAt`.
  2. Fix minor double-fetch on save in `EncyclopediaAdminTab.tsx`.
  3. Add basic search/filter to `MessagesAdminTab`.
- **Files to Modify:** `src/pages/admin/CategoriesSourcesTabs.tsx`, `src/pages/admin/MediaHomeMessagesTabs.tsx`, `src/pages/admin/EncyclopediaAdminTab.tsx`.
- **Dependencies:** None (independent of Phases 1–3).
- **Caution / Risk:** Medium — `updateDoc` payloads must strictly match `affectedKeys().hasOnly(...)` in `firestore.rules` (do not send `createdAt`).
- **Acceptance Criteria:**
  - Admin can edit existing categories, sources, and videos without `PERMISSION_DENIED`.
  - All existing create/delete flows and delete confirmations remain intact.
- **Testing:** `bun run lint`, `bun run build`, and manual CRUD test against Firestore emulator or staging.

---

### Phase 5: Bee Products CMS Integration (No E-Commerce)
*Focus: Make the educational bee products encyclopedia editable from the Admin Dashboard.*

- **Tasks:**
  1. Add a `ProductsAdminTab` (edit name, subtitle, summary, sections, scientific/safety note, cover image, publish toggle — **strictly no pricing/cart/inventory**).
  2. Wire `BeeProductsPage.tsx` to read published `products` from Firestore with static `BEE_PRODUCTS_DATA` fallback.
  3. Add tab entry in `AdminPage.tsx`.
- **Files to Modify:** `src/pages/admin/ProductsAdminTab.tsx` (new), `src/pages/AdminPage.tsx`, `src/pages/BeeProductsPage.tsx`, `src/data/firestoreService.ts`.
- **Dependencies:** Best done after Phase 4 patterns are stable.
- **Caution / Risk:** Low-Medium — validate `sections` objects strictly against `isValidProductSection` in `firestore.rules` (`heading`, `body` only).
- **Acceptance Criteria:**
  - Published Firestore product entries override static defaults without visual changes.
  - Unpublished or missing Firestore data falls back cleanly to static content.
- **Testing:** `bun run lint`, `bun run build`, verify all 5 products in `ar`/`ku`/`en` with zero e-commerce UI.

---

### Phase 6: External Operational Checklists (Non-Code)

#### B. Firebase Console Actions
- Verify Storage bucket is active (no HTTP 404) and compare live rules against `firestore.rules` & `storage.rules`.
- Create required composite indexes (`articles` for `ar`/`ku`/`en`, `encyclopediaEntries`).
- Verify Google Sign-In enabled, Email/Password disabled (after checking Users), Authorized Domains limited to production.
- Enable 2FA/MFA on all admin Google accounts.
- Restrict Firebase Web API key in Google Cloud Console (HTTP referrers + allowed APIs).
- Run `scripts/set-admin-claim.mjs` from a trusted environment to grant `{ admin: true }` to verified admins, then verify Firestore + Storage access.
- Verify automated Firestore backups/PITR status.
- Audit live Firestore image URLs to confirm none rely on blocked external domains outside Firebase Storage.

#### C. Hosting & Domain Actions
- Deploy on **Node.js 22+** with Root Directory `Taneen.iq-main/Taneen.iq-main`.
- Set `NODE_ENV=production`, `APP_URL=https://<production-domain>`, and `TRUST_PROXY=1` (or `loopback` if behind a local reverse proxy).
- Verify HTTPS certificate, `HSTS` header on production HTTPS (and absent on `localhost` HTTP), and set up basic uptime/error monitoring.

---

## 3. Recommended First Implementation Phase

**Recommended First Phase: Phase 1 — Dynamic SEO & Visitor Performance Quick Wins**

**Why Phase 1 should come first:**
1. It directly improves **public visitor experience and search discoverability** (caching hashed assets + dynamic article indexing in `sitemap.xml`) with zero changes to authentication, security rules, or visual design.
2. It is completely **independent** of Firebase Console access or Custom Claims rollout, so it can be executed, linted, built, and verified locally immediately.
3. Cleaning up `vite.config.ts` (`import.meta.dirname`) and removing unused `@google/genai` reduces build noise and attack surface before moving into bundle splitting (Phase 2) and production launch checks.
