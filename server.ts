import crypto from 'crypto';
import express from 'express';
import helmet from 'helmet';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_CHECK_SITE_KEY_RE = /^[A-Za-z0-9_-]{20,200}$/;

type NodeEnvironment = 'production' | 'development' | 'test';
type TrustProxySetting = false | 'loopback' | number;

interface RuntimeConfig {
  nodeEnv: NodeEnvironment;
  isProd: boolean;
  port: number;
  baseUrl: string;
  trustProxy: TrustProxySetting;
  appCheckSiteKey: string | null;
  appCheckRequired: boolean;
}

class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

function isLocalHost(hostOrHeader: string | undefined): boolean {
  const raw = (hostOrHeader || '').trim().toLowerCase();
  if (!raw) return false;
  if (raw.startsWith('[')) {
    const closing = raw.indexOf(']');
    const ipv6 = closing > 1 ? raw.slice(1, closing) : '';
    return ipv6 === '::1' || ipv6 === '::ffff:127.0.0.1';
  }
  if (raw === '::1' || raw === '::ffff:127.0.0.1') return true;
  const host = raw.split(':')[0];
  return host === 'localhost' || host === '127.0.0.1';
}

function loadRecaptchaSiteKeyFromConfigFile(): string {
  const candidates = [
    path.resolve(__dirname, 'firebase-applet-config.json'),
    path.resolve(__dirname, '../firebase-applet-config.json'),
  ];
  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(candidate, 'utf-8')) as {
        recaptchaSiteKey?: unknown;
      };
      return typeof parsed.recaptchaSiteKey === 'string' ? parsed.recaptchaSiteKey.trim() : '';
    } catch {
      return '';
    }
  }
  return '';
}

function parseNodeEnv(raw: string | undefined, compiledEntry: boolean): NodeEnvironment {
  const value = (raw || '').trim().toLowerCase();
  if (!value) {
    if (compiledEntry) {
      throw new ConfigError(
        'NODE_ENV must be explicitly set to "production" when running the compiled server.'
      );
    }
    return 'development';
  }
  if (value !== 'production' && value !== 'development' && value !== 'test') {
    throw new ConfigError('NODE_ENV must be one of "production", "development", or "test".');
  }
  if (compiledEntry && value !== 'production') {
    throw new ConfigError('The compiled server must run with NODE_ENV=production.');
  }
  return value;
}

function parsePort(raw: string | undefined): number {
  const value = (raw || '').trim();
  if (!value) return 3000;
  if (!/^\d{1,5}$/.test(value)) {
    throw new ConfigError('PORT must be an integer between 1 and 65535.');
  }
  const port = Number(value);
  if (port < 1 || port > 65535) {
    throw new ConfigError('PORT must be an integer between 1 and 65535.');
  }
  return port;
}

function parseAppUrl(raw: string | undefined, isProd: boolean, port: number): string {
  const value = (raw || '').trim();
  if (!value) {
    if (isProd) {
      throw new ConfigError(
        'APP_URL is required in production (for example https://your-domain.example).'
      );
    }
    return `http://localhost:${port}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new ConfigError('APP_URL must be a valid absolute URL.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new ConfigError('APP_URL must use http or https.');
  }
  if (parsed.username || parsed.password) {
    throw new ConfigError('APP_URL must not contain credentials.');
  }
  if (parsed.search || parsed.hash) {
    throw new ConfigError('APP_URL must not contain a query string or fragment.');
  }
  if (parsed.pathname !== '/' && parsed.pathname !== '') {
    throw new ConfigError('APP_URL must be an origin without a path.');
  }
  if (isProd && parsed.protocol !== 'https:' && !isLocalHost(parsed.hostname)) {
    throw new ConfigError(
      'APP_URL must use https in production (http is allowed only for localhost).'
    );
  }
  return parsed.origin;
}

function parseTrustProxy(raw: string | undefined, isProd: boolean): TrustProxySetting {
  const value = (raw || '').trim().toLowerCase();
  if (!value) {
    if (isProd) {
      throw new ConfigError(
        'TRUST_PROXY is required in production. Use a trusted hop count (for example "1"), "loopback", or "none" when Node terminates TLS directly.'
      );
    }
    return false;
  }
  if (value === 'loopback') return 'loopback';
  if (value === 'none' || value === '0' || value === 'false') return false;
  if (/^[1-9]\d*$/.test(value)) {
    const hops = Number(value);
    if (Number.isSafeInteger(hops)) return hops;
  }
  throw new ConfigError('TRUST_PROXY must be a positive integer hop count, "loopback", or "none".');
}

function parseBooleanFlag(name: string, raw: string | undefined): boolean {
  const value = (raw || '').trim().toLowerCase();
  if (!value || value === 'false' || value === '0') return false;
  if (value === 'true' || value === '1') return true;
  throw new ConfigError(`${name} must be "true" or "false".`);
}

function resolveAppCheckSiteKey(): string | null {
  const configured = [
    loadRecaptchaSiteKeyFromConfigFile(),
    (process.env.VITE_FIREBASE_RECAPTCHA_SITE_KEY || '').trim(),
  ].find((candidate) => candidate.length > 0);

  if (!configured) return null;
  if (!APP_CHECK_SITE_KEY_RE.test(configured)) {
    throw new ConfigError(
      'Configured reCAPTCHA site key (recaptchaSiteKey or VITE_FIREBASE_RECAPTCHA_SITE_KEY) has an invalid format.'
    );
  }
  return configured;
}

function loadRuntimeConfig(): RuntimeConfig {
  const compiledEntry = path.extname(__filename).toLowerCase() === '.mjs';
  const nodeEnv = parseNodeEnv(process.env.NODE_ENV, compiledEntry);
  const isProd = nodeEnv === 'production';
  const port = parsePort(process.env.PORT);
  const baseUrl = parseAppUrl(process.env.APP_URL, isProd, port);
  const trustProxy = parseTrustProxy(process.env.TRUST_PROXY, isProd);
  const appCheckSiteKey = resolveAppCheckSiteKey();
  const appCheckRequired = parseBooleanFlag('APP_CHECK_REQUIRED', process.env.APP_CHECK_REQUIRED);

  if (appCheckRequired && !appCheckSiteKey) {
    throw new ConfigError(
      'APP_CHECK_REQUIRED=true but no reCAPTCHA site key is configured. Set VITE_FIREBASE_RECAPTCHA_SITE_KEY or firebase-applet-config.json recaptchaSiteKey.'
    );
  }

  return {
    nodeEnv,
    isProd,
    port,
    baseUrl,
    trustProxy,
    appCheckSiteKey,
    appCheckRequired,
  };
}

function loadRuntimeConfigOrExit(): RuntimeConfig {
  try {
    return loadRuntimeConfig();
  } catch (err) {
    const message = err instanceof ConfigError ? err.message : 'Invalid server configuration.';
    console.error(`[config] ${message}`);
    process.exit(1);
  }
}

const runtimeConfig = loadRuntimeConfigOrExit();
const isProd = runtimeConfig.isProd;
const PORT = runtimeConfig.port;
const BASE_URL = runtimeConfig.baseUrl;

if (isProd && !runtimeConfig.appCheckSiteKey) {
  console.warn(
    '[config] Firebase App Check is not configured (optional). Set VITE_FIREBASE_RECAPTCHA_SITE_KEY to enable client App Check; this server does not verify Firebase Console enforcement.'
  );
}

function isSecureProductionRequest(req: express.Request): boolean {
  if (!isProd) return false;
  if (isLocalHost(req.hostname) || isLocalHost(req.headers.host)) return false;
  return req.secure;
}

function configureTrustProxy(app: express.Express): void {
  if (runtimeConfig.trustProxy === false) return;
  app.set('trust proxy', runtimeConfig.trustProxy);
}

// Firebase project origins matching firebase-applet-config.json
const FIREBASE_AUTH_DOMAIN = 'fleet-ability-94flp.firebaseapp.com';
const FIREBASE_STORAGE_BUCKET = 'fleet-ability-94flp.firebasestorage.app';

const LOCALES = ['ar', 'ku', 'en'] as const;
type Locale = (typeof LOCALES)[number];

const PAGE_SLUGS = [
  '',
  'bee-world',
  'bee-products',
  'iraqi-honey',
  'pollination',
  'knowledge',
  'library',
  'articles',
  'about',
  'contact',
];

const KNOWN_EXACT_ROUTES = new Set([
  'iraqi-honey',
  'pollination',
  'knowledge',
  'library',
  'about',
  'contact',
  'privacy',
]);

const BEE_WORLD_SLUGS = new Set([
  'types',
  'colony',
  'queen',
  'workers',
  'drones',
  'lifecycle',
  'hive-life',
  'nutrition',
  'waggle-dance',
  'beekeeping-basics',
]);

const VALID_SLUG_RE = /^[a-z0-9-]{2,120}$/;

function isKnownSpaRoute(urlPath: string): boolean {
  const cleaned = urlPath.split('?')[0].replace(/\/+$/, '') || '/';
  const parts = cleaned.split('/').filter(Boolean);

  if (parts.length === 0) return true;

  const rest = (LOCALES as readonly string[]).includes(parts[0])
    ? parts.slice(1)
    : parts;

  if (rest.length === 0) return true;
  if (rest.length > 2) return false;

  const [head, tail] = rest;

  if (KNOWN_EXACT_ROUTES.has(head)) {
    return rest.length === 1;
  }
  if (head === 'bee-world') {
    return rest.length === 1 || BEE_WORLD_SLUGS.has(tail);
  }
  if (head === 'bee-products') {
    // Static reference slugs plus admin-published slugs stored in Firestore.
    // Unknown slugs render the client-side not-found state; Firestore rules still
    // decide whether a product slug is publicly readable.
    return rest.length === 1 || VALID_SLUG_RE.test(tail);
  }
  if (head === 'articles' || head === 'admin') {
    return rest.length === 1 || VALID_SLUG_RE.test(tail);
  }

  return false;
}

const SEO_BY_LOCALE: Record<
  Locale,
  { dir: 'rtl' | 'ltr'; title: string; description: string; ogLocale: string }
> = {
  ar: {
    dir: 'rtl',
    title: 'طنين – صوت العسل العراقي | موسوعة النحل والعسل',
    description:
      'منصة طنين المعرفية والتعليمية عن عالم النحل، منتجات النحل، التلقيح والبيئة، وقيمة العسل العراقي.',
    ogLocale: 'ar_IQ',
  },
  ku: {
    dir: 'rtl',
    title: 'تەنین – دەنگی هەنگوینی عێراق | زانستنامەی هەنگ و هەنگوین',
    description:
      'پلاتفۆرمی فێرکاری و زانستی تەنین دەربارەی جیهانی هەنگ، بەرهەمەکانی هەنگ، گەردەکردن و هەنگوینی عێراقی.',
    ogLocale: 'ckb_IQ',
  },
  en: {
    dir: 'ltr',
    title: 'TANEEN – Voice of Iraqi Honey | Bee & Honey Encyclopedia',
    description:
      'An Iraqi educational platform dedicated to raising awareness about bees, honey, bee products, pollination, and Iraqi honey.',
    ogLocale: 'en_US',
  },
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseLocaleAndSubpath(urlPath: string): { locale: Locale; subpath: string } {
  const cleaned = urlPath.split('?')[0].replace(/\/+$/, '') || '/';
  const parts = cleaned.split('/').filter(Boolean);
  const first = parts[0] as Locale | undefined;
  if (first && (LOCALES as readonly string[]).includes(first)) {
    return {
      locale: first,
      subpath: parts.slice(1).join('/'),
    };
  }
  return {
    locale: 'ar',
    subpath: parts.join('/'),
  };
}

function injectSeoTags(html: string, urlPath: string, isNotFound = false): string {
  const { locale, subpath } = parseLocaleAndSubpath(urlPath);
  const seo = SEO_BY_LOCALE[locale];
  const normalizedSub = subpath ? `/${subpath}` : '';
  const canonicalUrl = `${BASE_URL}/${locale}${normalizedSub}`;

  const notFoundTitle: Record<Locale, string> = {
    ar: '404 – الصفحة غير موجودة | طنين',
    ku: '404 – لاپەڕە نەدۆزرایەوە | تەنین',
    en: '404 – Page not found | TANEEN',
  };

  const titleToUse = isNotFound ? notFoundTitle[locale] : seo.title;

  const headLinks = isNotFound
    ? '<meta name="robots" content="noindex, nofollow" />'
    : [
        ...LOCALES.map(
          (loc) =>
            `<link rel="alternate" hreflang="${loc}" href="${escapeHtml(`${BASE_URL}/${loc}${normalizedSub}`)}" />`
        ),
        `<link rel="alternate" hreflang="x-default" href="${escapeHtml(`${BASE_URL}/ar${normalizedSub}`)}" />`,
        `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
        `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
      ].join('\n    ');

  const orgSchema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'TANEEN – Voice of Iraqi Honey',
    alternateName: ['طنين', 'تەنین'],
    url: BASE_URL,
    description: SEO_BY_LOCALE.en.description,
    inLanguage: ['ar', 'ku', 'en'],
    areaServed: { '@type': 'Country', name: 'Iraq' },
  }).replace(/</g, '\\u003c');

  let updated = html;
  updated = updated.replace(
    /<html[^>]*>/i,
    `<html lang="${locale}" dir="${seo.dir}">`
  );
  updated = updated.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(titleToUse)}</title>`
  );
  updated = updated.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtml(titleToUse)}" />`
  );
  updated = updated.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
  );

  const injection = `    ${headLinks}
    <meta property="og:locale" content="${seo.ogLocale}" />${
      isNotFound ? '' : `\n    <script type="application/ld+json">${orgSchema}</script>`
    }
  </head>`;

  updated = updated.replace(/<\/head>/i, injection);
  return updated;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  configureTrustProxy(app);

  if (!isProd) {
    app.use((_req, res, next) => {
      res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
      next();
    });
  }

  const devConnectSrc = !isProd
    ? [`ws://localhost:${PORT}`, `http://localhost:${PORT}`, `ws://127.0.0.1:${PORT}`]
    : [];

  // App Check / reCAPTCHA v3 origins are only allowed when a site key is configured.
  // Verified against @firebase/app-check (api.js, gstatic client script, token endpoint)
  // and Google's reCAPTCHA CSP guidance.
  const appCheckCspEnabled = runtimeConfig.appCheckSiteKey !== null;
  const appCheckScriptSrc = appCheckCspEnabled
    ? ['https://www.google.com/recaptcha/', 'https://www.gstatic.com/recaptcha/']
    : [];
  const appCheckConnectSrc = appCheckCspEnabled
    ? ['https://content-firebaseappcheck.googleapis.com', 'https://www.google.com/recaptcha/']
    : [];
  const appCheckFrameSrc = appCheckCspEnabled
    ? ['https://www.google.com/recaptcha/', 'https://recaptcha.google.com/recaptcha/']
    : [];

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: isProd
            ? ["'self'", 'https://apis.google.com', ...appCheckScriptSrc]
            : [
                "'self'",
                'https://apis.google.com',
                ...appCheckScriptSrc,
                (_req, res) => `'nonce-${String((res as express.Response).locals?.cspNonce || '')}'`,
              ],
          styleSrc: isProd
            ? ["'self'", 'https://fonts.googleapis.com']
            : ["'self'", 'https://fonts.googleapis.com', "'unsafe-inline'"],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: [
            "'self'",
            'blob:',
            'data:',
            'https://firebasestorage.googleapis.com',
            `https://${FIREBASE_STORAGE_BUCKET}`,
          ],
          connectSrc: [
            "'self'",
            'https://identitytoolkit.googleapis.com',
            'https://securetoken.googleapis.com',
            'https://apis.google.com',
            'https://www.googleapis.com',
            'https://firestore.googleapis.com',
            'wss://firestore.googleapis.com',
            'https://firebasestorage.googleapis.com',
            `https://${FIREBASE_STORAGE_BUCKET}`,
            ...appCheckConnectSrc,
            ...devConnectSrc,
          ],
          frameSrc: [
            'https://www.youtube.com',
            `https://${FIREBASE_AUTH_DOMAIN}`,
            'https://accounts.google.com',
            ...appCheckFrameSrc,
          ],
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
          upgradeInsecureRequests: null,
        },
      },
      // Required for Firebase Auth signInWithPopup (Google Sign-In)
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      frameguard: { action: 'deny' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      xContentTypeOptions: true,
      hsts: false,
    })
  );

  // Send HSTS and upgrade-insecure-requests only on actual secure production requests
  const hstsMiddleware = helmet.hsts({
    maxAge: 31536000,
    includeSubDomains: true,
  });

  app.use((req, res, next) => {
    if (isSecureProductionRequest(req)) {
      const csp = res.getHeader('Content-Security-Policy');
      if (typeof csp === 'string' && !csp.includes('upgrade-insecure-requests')) {
        res.setHeader('Content-Security-Policy', `${csp}; upgrade-insecure-requests`);
      }
      return hstsMiddleware(req, res, next);
    }
    next();
  });

  app.use(express.json({ limit: '100kb' }));

interface SitemapArticle {
  slug: string;
  locales: Locale[];
  lastmod: string | null;
}

interface FirestoreConfigSubset {
  projectId: string;
  databaseId: string;
}

const SITEMAP_CACHE_TTL_MS = 5 * 60 * 1000;
const SITEMAP_FETCH_TIMEOUT_MS = 4000;
let cachedSitemapArticles: { fetchedAt: number; articles: SitemapArticle[] } | null = null;

function loadFirestoreConfig(): FirestoreConfigSubset | null {
  const candidates = [
    path.resolve(__dirname, 'firebase-applet-config.json'),
    path.resolve(__dirname, '../firebase-applet-config.json'),
  ];
  for (const candidate of candidates) {
    if (!fs.existsSync(candidate)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(candidate, 'utf-8')) as {
        projectId?: unknown;
        firestoreDatabaseId?: unknown;
      };
      const projectId = typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
      const databaseId =
        typeof parsed.firestoreDatabaseId === 'string' ? parsed.firestoreDatabaseId.trim() : '';
      if (
        /^[a-z0-9-]+$/i.test(projectId) &&
        /^[a-z0-9-()]+$/i.test(databaseId)
      ) {
        return { projectId, databaseId };
      }
    } catch {
      return null;
    }
  }
  return null;
}

function toIsoDate(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().split('T')[0];
}

interface FirestoreQueryRow {
  document?: {
    fields?: {
      slug?: { stringValue?: string };
      isPublished?: { booleanValue?: boolean };
      updatedAt?: { timestampValue?: string };
      createdAt?: { timestampValue?: string };
      ar?: { mapValue?: { fields?: { status?: { stringValue?: string } } } };
      ku?: { mapValue?: { fields?: { status?: { stringValue?: string } } } };
      en?: { mapValue?: { fields?: { status?: { stringValue?: string } } } };
    };
  };
}

async function fetchPublishedArticlesForSitemap(): Promise<{
  articles: SitemapArticle[];
  fromFallback: boolean;
}> {
  if (
    cachedSitemapArticles &&
    Date.now() - cachedSitemapArticles.fetchedAt < SITEMAP_CACHE_TTL_MS
  ) {
    return { articles: cachedSitemapArticles.articles, fromFallback: false };
  }

  const config = loadFirestoreConfig();
  if (!config) {
    return { articles: [], fromFallback: true };
  }

  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    config.projectId
  )}/databases/${encodeURIComponent(config.databaseId)}/documents:runQuery`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'articles' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'isPublished' },
              op: 'EQUAL',
              value: { booleanValue: true },
            },
          },
          select: {
            fields: [
              { fieldPath: 'slug' },
              { fieldPath: 'isPublished' },
              { fieldPath: 'updatedAt' },
              { fieldPath: 'createdAt' },
              { fieldPath: 'ar.status' },
              { fieldPath: 'ku.status' },
              { fieldPath: 'en.status' },
            ],
          },
          limit: 500,
        },
      }),
      signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`Firestore sitemap query returned HTTP ${response.status}`);
    }

    const rows = (await response.json()) as FirestoreQueryRow[];
    if (!Array.isArray(rows)) {
      throw new Error('Unexpected Firestore sitemap response shape');
    }

    const bySlug = new Map<string, { locales: Set<Locale>; lastmod: string | null }>();

    for (const row of rows) {
      const fields = row.document?.fields;
      if (!fields || fields.isPublished?.booleanValue !== true) continue;

      const slug = (fields.slug?.stringValue || '').trim().toLowerCase();
      if (!VALID_SLUG_RE.test(slug)) continue;

      const publishedLocales = LOCALES.filter(
        (loc) => fields[loc]?.mapValue?.fields?.status?.stringValue === 'published'
      );
      if (publishedLocales.length === 0) continue;

      const lastmod =
        toIsoDate(fields.updatedAt?.timestampValue) ||
        toIsoDate(fields.createdAt?.timestampValue);

      const existing = bySlug.get(slug);
      if (existing) {
        for (const loc of publishedLocales) existing.locales.add(loc);
        if (lastmod && (!existing.lastmod || lastmod > existing.lastmod)) {
          existing.lastmod = lastmod;
        }
      } else {
        bySlug.set(slug, { locales: new Set(publishedLocales), lastmod });
      }
    }

    const articles: SitemapArticle[] = Array.from(bySlug.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([slug, value]) => ({
        slug,
        locales: LOCALES.filter((loc) => value.locales.has(loc)),
        lastmod: value.lastmod,
      }));

    cachedSitemapArticles = { fetchedAt: Date.now(), articles };
    return { articles, fromFallback: false };
  } catch (err) {
    if (!isProd) {
      console.warn('Sitemap Firestore fetch failed; serving static routes:', err);
    } else {
      console.warn(
        'Sitemap Firestore fetch failed; serving static routes:',
        err instanceof Error ? err.message : 'unknown error'
      );
    }
    return { articles: [], fromFallback: true };
  }
}

// robots.txt for search engine indexing
  app.get('/robots.txt', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /ar/admin',
        'Disallow: /ku/admin',
        'Disallow: /en/admin',
        `Sitemap: ${BASE_URL}/sitemap.xml`,
      ].join('\n')
    );
  });

  // Dynamic multilingual sitemap.xml with static routes + published Firestore articles
  app.get('/sitemap.xml', async (_req, res) => {
    const entries: string[] = [];
    const seenLocs = new Set<string>();

    for (const slug of PAGE_SLUGS) {
      const sub = slug ? `/${slug}` : '';
      for (const loc of LOCALES) {
        const locUrl = `${BASE_URL}/${loc}${sub}`;
        if (seenLocs.has(locUrl)) continue;
        seenLocs.add(locUrl);

        const alternates = [
          ...LOCALES.map(
            (alt) =>
              `    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeHtml(`${BASE_URL}/${alt}${sub}`)}" />`
          ),
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(`${BASE_URL}/ar${sub}`)}" />`,
        ].join('\n');

        entries.push(
          [
            '  <url>',
            `    <loc>${escapeHtml(locUrl)}</loc>`,
            `    <changefreq>${slug === '' || slug === 'articles' ? 'weekly' : 'monthly'}</changefreq>`,
            `    <priority>${slug === '' ? '1.0' : '0.8'}</priority>`,
            alternates,
            '  </url>',
          ].join('\n')
        );
      }
    }

    const { articles, fromFallback } = await fetchPublishedArticlesForSitemap();

    for (const article of articles) {
      const defaultLocale = article.locales.includes('ar') ? 'ar' : article.locales[0];
      for (const loc of article.locales) {
        const locUrl = `${BASE_URL}/${loc}/articles/${article.slug}`;
        if (seenLocs.has(locUrl)) continue;
        seenLocs.add(locUrl);

        const alternates = [
          ...article.locales.map(
            (alt) =>
              `    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeHtml(`${BASE_URL}/${alt}/articles/${article.slug}`)}" />`
          ),
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(`${BASE_URL}/${defaultLocale}/articles/${article.slug}`)}" />`,
        ].join('\n');

        const lines = ['  <url>', `    <loc>${escapeHtml(locUrl)}</loc>`];
        if (article.lastmod) {
          lines.push(`    <lastmod>${article.lastmod}</lastmod>`);
        }
        lines.push('    <changefreq>monthly</changefreq>');
        lines.push('    <priority>0.7</priority>');
        lines.push(alternates);
        lines.push('  </url>');
        entries.push(lines.join('\n'));
      }
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      ...entries,
      '</urlset>',
    ].join('\n');

    res.setHeader('Cache-Control', fromFallback ? 'no-store' : 'public, max-age=300');
    res.type('application/xml').send(xml);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        const known = isKnownSpaRoute(url);
        const templatePath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        let html = injectSeoTags(template, url, !known);
        const nonce = String(res.locals.cspNonce || '');
        if (nonce) {
          html = html.replace(/<script\b(?![^>]*\bnonce=)/gi, `<script nonce="${nonce}"`);
        }
        res
          .status(known ? 200 : 404)
          .set({
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-cache',
          })
          .end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname);
    const indexHtmlPath = path.join(distDir, 'index.html');
    const hashedAssetsDir = path.join(distDir, 'assets');
    const unbundledAssetsDir = path.join(distDir, 'src', 'assets');

    // Never expose server-only build artifacts or source maps from dist/
    app.use((req, res, next) => {
      let decodedPath = req.path;
      try {
        decodedPath = decodeURIComponent(req.path);
      } catch {
        // Keep raw path if percent-encoding is malformed
      }
      const normalized = path.posix.normalize(decodedPath.replace(/\\/g, '/')).toLowerCase();
      if (
        /^\/server\.(?:mjs|cjs|js|ts)(?:\.map)?$/.test(normalized) ||
        /^\/[^/]+\.(?:mjs|cjs)$/.test(normalized) ||
        /\.map$/.test(normalized)
      ) {
        res.status(404).set('Cache-Control', 'no-cache').type('text/plain').send('Not Found');
        return;
      }
      next();
    });

    app.use(
      express.static(distDir, {
        index: false,
        dotfiles: 'ignore',
        setHeaders: (res, filePath) => {
          const resolved = path.resolve(filePath);
          if (resolved === path.resolve(indexHtmlPath) || resolved.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (
            path.dirname(resolved) === hashedAssetsDir &&
            /\.(?:js|mjs|css|woff2?|png|jpe?g|webp|svg|ico)$/i.test(resolved)
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (resolved.startsWith(unbundledAssetsDir + path.sep)) {
            res.setHeader('Cache-Control', 'public, max-age=86400');
          } else {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );

    app.use('*', (req, res) => {
      if (!fs.existsSync(indexHtmlPath)) {
        res.status(500).send('Production build not found.');
        return;
      }
      const known = isKnownSpaRoute(req.originalUrl);
      const template = fs.readFileSync(indexHtmlPath, 'utf-8');
      const html = injectSeoTags(template, req.originalUrl, !known);
      res
        .status(known ? 200 : 404)
        .set({
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
        })
        .end(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `TANEEN server running on http://localhost:${PORT} (${runtimeConfig.nodeEnv}; App Check CSP ${appCheckCspEnabled ? 'enabled' : 'disabled'})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
