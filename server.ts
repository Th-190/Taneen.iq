import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;
const BASE_URL = (process.env.APP_URL || `http://localhost:${PORT}`).replace(/\/$/, '');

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

const BEE_PRODUCT_SLUGS = new Set([
  'honey',
  'royal-jelly',
  'bee-pollen',
  'propolis',
  'bee-venom',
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
    return rest.length === 1 || BEE_PRODUCT_SLUGS.has(tail);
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
  });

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
  app.use(express.json({ limit: '100kb' }));

  // robots.txt for search engine indexing
  app.get('/robots.txt', (_req, res) => {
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

  // Dynamic multilingual sitemap.xml with hreflang alternates
  app.get('/sitemap.xml', (_req, res) => {
    const now = new Date().toISOString().split('T')[0];
    const entries: string[] = [];

    for (const slug of PAGE_SLUGS) {
      const sub = slug ? `/${slug}` : '';
      for (const loc of LOCALES) {
        const locUrl = `${BASE_URL}/${loc}${sub}`;
        const alternates = LOCALES.map(
          (alt) =>
            `    <xhtml:link rel="alternate" hreflang="${alt}" href="${escapeHtml(`${BASE_URL}/${alt}${sub}`)}" />`
        ).join('\n');
        entries.push(
          [
            '  <url>',
            `    <loc>${escapeHtml(locUrl)}</loc>`,
            `    <lastmod>${now}</lastmod>`,
            `    <changefreq>${slug === '' || slug === 'articles' ? 'weekly' : 'monthly'}</changefreq>`,
            `    <priority>${slug === '' ? '1.0' : '0.8'}</priority>`,
            alternates,
            '  </url>',
          ].join('\n')
        );
      }
    }

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      ...entries,
      '</urlset>',
    ].join('\n');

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
        const html = injectSeoTags(template, url, !known);
        res.status(known ? 200 : 404).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname);
    const indexHtmlPath = path.join(distDir, 'index.html');

    app.use(express.static(distDir, { index: false }));

    app.use('*', (req, res) => {
      if (!fs.existsSync(indexHtmlPath)) {
        res.status(500).send('Production build not found.');
        return;
      }
      const known = isKnownSpaRoute(req.originalUrl);
      const template = fs.readFileSync(indexHtmlPath, 'utf-8');
      const html = injectSeoTags(template, req.originalUrl, !known);
      res.status(known ? 200 : 404).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TANEEN server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
