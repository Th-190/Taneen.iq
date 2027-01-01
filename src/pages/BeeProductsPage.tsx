import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { EditorialImage } from '../components/EditorialImage';
import { SeoHead } from '../components/SeoHead';
import { ShareButton } from '../components/ShareButton';
import { useRouter } from '../contexts/LocaleContext';
import { TANEEN_IMAGES } from '../data/assets';
import { BEE_PRODUCTS_DATA, type ProductStaticEntry } from '../data/editorialContent';
import { fetchPublishedProducts } from '../data/firestoreService';
import { UI_DICT } from '../i18n/translations';
import type { BeeProductRecord, Locale } from '../types';

interface MergedProduct {
  slug: string;
  order: number;
  image: string;
  staticEntry?: ProductStaticEntry;
  record?: BeeProductRecord;
}

interface LocalizedProduct {
  slug: string;
  image: string;
  name: string;
  subtitle: string;
  summary: string;
  sections: { heading: string; body: string }[];
  safetyNote: string;
  fromFirestore: boolean;
}

/**
 * Merges published Firestore product entries over the built-in static content.
 * - A published Firestore entry with the same slug overrides the built-in entry.
 * - Built-in entries without a published Firestore override keep rendering static content.
 * - Published entries with new slugs are appended and ordered by `order`.
 * Drafts are never returned by the public query and never rendered here.
 */
function mergePublishedProducts(published: BeeProductRecord[]): MergedProduct[] {
  const bySlug = new Map<string, BeeProductRecord>();
  for (const rec of published) {
    if (!rec || rec.isPublished !== true) continue;
    const cleanSlug = typeof rec.slug === 'string' ? rec.slug.trim().toLowerCase() : '';
    if (!/^[a-z0-9-]{2,80}$/.test(cleanSlug) || bySlug.has(cleanSlug)) continue;
    bySlug.set(cleanSlug, { ...rec, slug: cleanSlug });
  }

  const merged: MergedProduct[] = BEE_PRODUCTS_DATA.map((entry, idx) => {
    const override = bySlug.get(entry.slug);
    return {
      slug: entry.slug,
      order: override && Number.isFinite(override.order) ? override.order : idx + 1,
      image: (override?.coverImage || '').trim() || entry.image,
      staticEntry: entry,
      record: override,
    };
  });

  const staticSlugs = new Set<string>(BEE_PRODUCTS_DATA.map((entry) => entry.slug));
  bySlug.forEach((rec) => {
    if (staticSlugs.has(rec.slug)) return;
    merged.push({
      slug: rec.slug,
      order: Number.isFinite(rec.order) ? rec.order : merged.length + 1,
      image: (rec.coverImage || '').trim() || TANEEN_IMAGES.beeProductsFlatlay,
      record: rec,
    });
  });

  merged.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
  return merged;
}

function localizeProduct(item: MergedProduct, locale: Locale): LocalizedProduct {
  const staticEntry = item.staticEntry;
  const record = item.record;

  if (record) {
    const tr = record[locale] || record.en || record.ar || record.ku;
    const name = (tr?.name || '').trim() || staticEntry?.name[locale] || item.slug;
    const subtitle = (tr?.subtitle || '').trim();
    const summary = (tr?.summary || '').trim();
    const sections = Array.isArray(tr?.sections)
      ? tr.sections
          .map((section) => ({
            heading: typeof section?.heading === 'string' ? section.heading.trim() : '',
            body: typeof section?.body === 'string' ? section.body.trim() : '',
          }))
          .filter((section) => section.heading.length > 0)
      : [];
    const safetyNote = (tr?.scientificNote || '').trim();

    return {
      slug: item.slug,
      image: item.image,
      name,
      subtitle,
      summary,
      sections,
      safetyNote,
      fromFirestore: true,
    };
  }

  if (staticEntry) {
    return {
      slug: item.slug,
      image: item.image,
      name: staticEntry.name[locale],
      subtitle: staticEntry.subtitle[locale],
      summary: staticEntry.summary[locale],
      sections: staticEntry.sections.map((section) => ({
        heading: section.heading[locale],
        body: section.body[locale],
      })),
      safetyNote: staticEntry.safetyNote[locale],
      fromFirestore: false,
    };
  }

  return {
    slug: item.slug,
    image: item.image,
    name: item.slug,
    subtitle: '',
    summary: '',
    sections: [],
    safetyNote: '',
    fromFirestore: false,
  };
}

export function BeeProductsPage() {
  const { locale, slug, navigate } = useRouter();
  const t = UI_DICT[locale];

  const [published, setPublished] = useState<BeeProductRecord[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setLoadFailed(false);

    fetchPublishedProducts(60)
      .then((rows) => {
        if (!mounted) return;
        setPublished(rows);
      })
      .catch(() => {
        if (!mounted) return;
        // Fail closed to built-in static content; drafts are never shown.
        setPublished(null);
        setLoadFailed(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const merged = useMemo(() => mergePublishedProducts(published || []), [published]);
  const localizedList = useMemo(
    () => merged.map((item) => localizeProduct(item, locale)),
    [merged, locale]
  );

  const requestedSlug = slug.trim();
  const activeItem = requestedSlug
    ? merged.find((item) => item.slug === requestedSlug)
    : merged[0];
  const active = activeItem ? localizeProduct(activeItem, locale) : null;

  if (!active) {
    const isResolvingSlug = Boolean(requestedSlug) && loading;

    return (
      <div className="bg-white py-12 lg:py-16">
        <SeoHead
          title={
            isResolvingSlug
              ? `${t.nav.beeProducts} – TANEEN`
              : `${t.common.notFoundTitle} | ${t.nav.beeProducts} – TANEEN`
          }
          description={t.home.productsSubtitle}
        />

        <div className="max-w-[1380px] mx-auto px-6 lg:px-8">
          <Breadcrumb items={[{ label: t.nav.beeProducts, path: 'bee-products' }]} />

          <div className="border-b border-[#E5E5E0] pb-8 mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-3">
              {t.nav.beeProducts}
            </h1>
            <p className="text-base text-[#525252] max-w-2xl leading-relaxed">
              {t.home.productsSubtitle}
            </p>
          </div>

          {isResolvingSlug ? (
            <div role="status" aria-live="polite" className="py-10 text-sm text-[#525252]">
              {t.products.loading}
            </div>
          ) : loadFailed && requestedSlug ? (
            <div className="border border-[#E5E5E0] bg-[#FAF9F6] p-8 space-y-4">
              <p className="text-sm text-[#525252] leading-relaxed">{t.products.errorFallback}</p>
              <button
                type="button"
                onClick={() => navigate('bee-products')}
                className="px-5 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold"
              >
                {t.nav.beeProducts}
              </button>
            </div>
          ) : requestedSlug ? (
            <div className="border border-[#E5E5E0] bg-[#FAF9F6] p-8 space-y-4">
              <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial">
                {t.common.notFoundTitle}
              </h2>
              <p className="text-sm text-[#525252] leading-relaxed">{t.common.notFoundBody}</p>
              <button
                type="button"
                onClick={() => navigate('bee-products')}
                className="px-5 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold"
              >
                {t.nav.beeProducts}
              </button>
            </div>
          ) : (
            <div className="border border-[#E5E5E0] bg-[#FAF9F6] p-8 space-y-3">
              {loadFailed && (
                <p role="status" className="text-sm text-[#525252] leading-relaxed">
                  {t.products.errorFallback}
                </p>
              )}
              <p className="text-sm text-[#525252] leading-relaxed">{t.products.empty}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead
        title={`${active.name} | ${t.nav.beeProducts} – TANEEN`}
        description={active.summary || active.subtitle || t.home.productsSubtitle}
        image={active.image}
      />

      <div className="max-w-[1380px] mx-auto px-6 lg:px-8" aria-busy={loading}>
        <Breadcrumb
          items={[
            { label: t.nav.beeProducts, path: 'bee-products' },
            ...(requestedSlug ? [{ label: active.name }] : []),
          ]}
        />

        <div className="border-b border-[#E5E5E0] pb-8 mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-3">
            {t.nav.beeProducts}
          </h1>
          <p className="text-base text-[#525252] max-w-2xl leading-relaxed">
            {t.home.productsSubtitle}
          </p>
        </div>

        {loading && (
          <p role="status" aria-live="polite" className="mb-4 text-xs text-[#525252]">
            {t.products.loading}
          </p>
        )}
        {!loading && loadFailed && (
          <p
            role="status"
            className="mb-6 border border-[#E5E5E0] bg-[#FAF9F6] p-3 text-xs text-[#525252] leading-relaxed"
          >
            {t.products.errorFallback}
          </p>
        )}

        {/* Interactive Product Selector Tabs */}
        <div
          className="flex flex-nowrap sm:flex-wrap overflow-x-auto gap-2 mb-8 sm:mb-12 border-b-2 border-[#1D1D1D] pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
          role="tablist"
        >
          {localizedList.map((product, idx) => {
            const selected = product.slug === active.slug;
            return (
              <button
                key={product.slug}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => navigate(`bee-products/${product.slug}`)}
                className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-full border-2 transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[#FCBD00] text-[#1D1D1D] border-[#1D1D1D]'
                    : 'bg-white text-[#1D1D1D]/75 border-[#E5E5E0] hover:text-[#1D1D1D] hover:border-[#1D1D1D]'
                }`}
              >
                <span className="tabular-nums opacity-70 me-1.5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {product.name}
              </button>
            );
          })}
        </div>

        {/* Product Detail Editorial Canvas */}
        <article className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <EditorialImage
              src={active.image}
              alt={active.name}
              aspectClass="aspect-[4/3]"
              className="border border-[#E5E5E0]"
              priority
            />
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-[#1D1D1D] font-editorial mb-2">
                  {active.name}
                </h2>
                {active.subtitle && (
                  <p className="text-base text-[#525252] whitespace-pre-line">{active.subtitle}</p>
                )}
              </div>
              <ShareButton title={active.name} />
            </div>

            {active.summary && (
              <p className="text-[16px] text-[#1D1D1D] leading-[1.85] max-w-2xl whitespace-pre-line">
                {active.summary}
              </p>
            )}

            {active.sections.length > 0 && (
              <div className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
                {active.sections.map((section, idx) => (
                  <div key={`${section.heading}-${idx}`} className="py-6 space-y-2">
                    <h3 className="text-lg font-bold text-[#1D1D1D]">{section.heading}</h3>
                    {section.body && (
                      <p className="text-[15px] text-[#525252] leading-[1.8] max-w-2xl whitespace-pre-line">
                        {section.body}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Scientific Evidence & Safety Warning Box */}
            {active.safetyNote && (
              <div
                className={`border p-6 flex items-start gap-3.5 ${
                  active.slug === 'bee-venom'
                    ? 'bg-[#FFF8E1] border-[#1D1D1D]'
                    : 'bg-[#FAF9F6] border-[#E5E5E0]'
                }`}
              >
                <AlertTriangle size={20} className="shrink-0 mt-0.5 text-[#1D1D1D]" />
                <p className="text-sm text-[#1D1D1D] leading-relaxed whitespace-pre-line">
                  {active.safetyNote}
                </p>
              </div>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
