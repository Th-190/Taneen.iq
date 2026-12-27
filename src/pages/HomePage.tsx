import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Play, ShieldAlert } from 'lucide-react';
import { EditorialImage } from '../components/EditorialImage';
import { SeoHead } from '../components/SeoHead';
import { useRouter } from '../contexts/LocaleContext';
import { TANEEN_BRAND, TANEEN_IMAGES } from '../data/assets';
import {
  normalizeSectionOrder,
  resolveCategoryLabel,
  type HomeSectionKey,
} from '../data/categories';
import { BEE_PRODUCTS_DATA, BEE_WORLD_TOPICS } from '../data/editorialContent';
import {
  fetchCategories,
  fetchHomeSettings,
  fetchPublishedArticles,
  fetchPublishedMedia,
} from '../data/firestoreService';
import { UI_DICT } from '../i18n/translations';
import type {
  ArticleRecord,
  CategoryRecord,
  HomeSettingsRecord,
  MediaItemRecord,
} from '../types';

export function HomePage() {
  const { locale, dir, navigate, buildHref } = useRouter();
  const t = UI_DICT[locale];
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [media, setMedia] = useState<MediaItemRecord[]>([]);
  const [settings, setSettings] = useState<HomeSettingsRecord | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchPublishedArticles(6).catch(() => []),
      fetchCategories().catch(() => []),
      fetchPublishedMedia(3).catch(() => []),
      fetchHomeSettings().catch(() => null),
    ]).then(([artRes, catRes, medRes, setRes]) => {
      if (!active) return;
      const localized = artRes.filter((a) => a[locale]?.status === 'published' && a[locale]?.title);
      setArticles(localized.slice(0, 3));
      setCategories(catRes);
      setMedia(
        medRes.filter((m) => m.language === locale || m.language === 'all').slice(0, 3)
      );
      setSettings(setRes);
    });
    return () => {
      active = false;
    };
  }, [locale]);

  const heroTitle =
    (locale === 'ar'
      ? settings?.heroTitleAr
      : locale === 'ku'
      ? settings?.heroTitleKu
      : settings?.heroTitleEn) || t.hero.title;

  const heroSubtitle =
    (locale === 'ar'
      ? settings?.heroSubtitleAr
      : locale === 'ku'
      ? settings?.heroSubtitleKu
      : settings?.heroSubtitleEn) || t.hero.subtitle;

  const heroImage = settings?.heroImage || TANEEN_IMAGES.heroBee;
  const iraqiImage = settings?.iraqiHoneyImage || TANEEN_IMAGES.zagrosApiary;
  const pollinationImage = settings?.pollinationImage || TANEEN_IMAGES.pollinationBlossom;

  const featuredBeeWorld = ['colony', 'hive-life', 'queen', 'lifecycle', 'beekeeping-basics']
    .map((slug) => BEE_WORLD_TOPICS.find((item) => item.slug === slug))
    .filter((item): item is (typeof BEE_WORLD_TOPICS)[number] => Boolean(item));

  const orderedSections = normalizeSectionOrder(settings?.sectionOrder);

  const sectionsByKey: Record<HomeSectionKey, ReactNode> = {
    hero: (
      <section className="relative bg-[#FCBD00] border-b-2 border-[#1D1D1D]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-7 lg:gap-12 items-center py-8 sm:py-12 lg:py-16">
            {/* Brand Lockup & Headline Column */}
            <div className="lg:col-span-6 flex flex-col justify-center items-center text-center lg:items-start lg:text-start">
              <img
                src={TANEEN_BRAND.lockupYellow}
                alt="منصة طنين – صوت العسل العراقي"
                className="h-26 sm:h-36 lg:h-40 w-auto object-contain mb-4 sm:mb-6"
              />
              <h1 className="text-[28px] sm:text-4xl lg:text-[46px] font-extrabold text-[#1D1D1D] font-editorial leading-[1.2] mb-3 sm:mb-5">
                {heroTitle}
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-[#1D1D1D]/90 leading-relaxed max-w-xl mb-6 sm:mb-8 font-medium">
                {heroSubtitle}
              </p>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-3.5 w-full sm:w-auto">
                <a
                  href={buildHref('bee-world')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('bee-world');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#1D1D1D] text-white text-xs sm:text-sm font-bold hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 flex-1 sm:flex-none"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowIcon size={15} />
                </a>
                <a
                  href={buildHref('bee-products')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('bee-products');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-7 py-3 sm:py-3.5 rounded-full bg-white border-2 border-[#1D1D1D] text-[#1D1D1D] text-xs sm:text-sm font-bold hover:bg-[#1D1D1D] hover:text-white transition-colors whitespace-nowrap shrink-0 flex-1 sm:flex-none"
                >
                  <span>{t.hero.ctaSecondary}</span>
                </a>
              </div>
            </div>

            {/* Natural Hero Photo framed cleanly in crisp 2px #1D1D1D border */}
            <div className="lg:col-span-6">
              <div className="w-full overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-[#1D1D1D] bg-white">
                <EditorialImage
                  src={heroImage}
                  alt={heroTitle}
                  aspectClass="aspect-[16/10] sm:aspect-[16/11]"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    ),
    about: (
      <section className="py-12 sm:py-16 lg:py-24 bg-white border-b-2 border-[#1D1D1D]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-start flex flex-col items-center lg:items-start">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#FCBD00] text-[#1D1D1D] text-xs font-bold">
              {t.home.aboutLabel}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1D1D1D] font-editorial leading-snug">
              {t.home.aboutTitle}
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-[#4A4A4A] leading-relaxed max-w-2xl">
              {t.home.aboutBody}
            </p>
            <div className="pt-1">
              <a
                href={buildHref('about')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('about');
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1D1D1D] text-white text-xs sm:text-sm font-bold hover:bg-neutral-800 transition-colors"
              >
                <span>{t.home.readStory}</span>
                <ArrowIcon size={15} />
              </a>
            </div>
          </div>
          <div className="lg:col-span-5 flex justify-center">
            <img
              src={TANEEN_BRAND.hiveIllustration}
              alt="خلية نحل طنين"
              className="w-full max-w-[220px] sm:max-w-[300px] lg:max-w-[360px] h-auto object-contain"
            />
          </div>
        </div>
      </section>
    ),
    'bee-world': (
      <section className="py-12 sm:py-16 lg:py-24 bg-[#FCBD00] border-b-2 border-[#1D1D1D]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-12">
            <div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1D1D1D] font-editorial">
                {t.home.beeWorldTitle}
              </h2>
              <p className="text-sm sm:text-[15px] text-[#1D1D1D]/85 mt-1.5 max-w-xl font-medium">
                {t.home.beeWorldSubtitle}
              </p>
            </div>
            <a
              href={buildHref('bee-world')}
              onClick={(e) => {
                e.preventDefault();
                navigate('bee-world');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D1D1D] text-white text-xs sm:text-sm font-bold hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>{t.home.exploreAll}</span>
              <ArrowIcon size={14} />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {featuredBeeWorld.map((item, idx) => (
              <a
                key={item.slug}
                href={buildHref(`bee-world/${item.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`bee-world/${item.slug}`);
                }}
                className={`group bg-white rounded-2xl sm:rounded-3xl border-2 border-[#1D1D1D] overflow-hidden hover:-translate-y-0.5 transition-transform flex flex-col ${
                  idx === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <EditorialImage
                  src={item.image}
                  alt={item.title[locale]}
                  aspectClass={idx === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                />
                <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between border-t-2 border-[#1D1D1D]">
                  <div>
                    <div className="text-[11px] sm:text-xs font-bold text-[#1D1D1D]/60 tabular-nums mb-1.5">
                      {String(idx + 1).padStart(2, '0')} · {t.nav.beeWorld}
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#1D1D1D] font-editorial group-hover:underline underline-offset-4 mb-1.5">
                      {item.title[locale]}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                      {item.summary[locale]}
                    </p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    ),
    products: (
      <section className="py-12 sm:py-16 lg:py-24 bg-white border-b-2 border-[#1D1D1D]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1D1D1D] font-editorial">
              {t.home.productsTitle}
            </h2>
            <p className="text-sm sm:text-[15px] text-[#4A4A4A] mt-1.5 max-w-2xl">
              {t.home.productsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
            {BEE_PRODUCTS_DATA.map((product, idx) => (
              <a
                key={product.slug}
                href={buildHref(`bee-products/${product.slug}`)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(`bee-products/${product.slug}`);
                }}
                className={`group rounded-2xl border-2 border-[#1D1D1D] p-3.5 sm:p-5 flex flex-col justify-between transition-transform hover:-translate-y-0.5 ${
                  idx === 0
                    ? 'col-span-2 sm:col-span-1 bg-[#FCBD00]'
                    : 'bg-white hover:bg-[#FAF9F5]'
                }`}
              >
                <div>
                  <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#1D1D1D] text-[#FCBD00] text-xs font-bold tabular-nums mb-3 sm:mb-4">
                    {idx + 1}
                  </span>
                  <div className="overflow-hidden rounded-xl border-2 border-[#1D1D1D] mb-3 sm:mb-4">
                    <EditorialImage
                      src={product.image}
                      alt={product.name[locale]}
                      aspectClass={idx === 0 ? 'aspect-[16/9] sm:aspect-[4/3]' : 'aspect-[4/3]'}
                    />
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#1D1D1D] font-editorial mb-1">
                    {product.name[locale]}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#1D1D1D]/80 leading-relaxed mb-4 line-clamp-2 sm:line-clamp-none">
                    {product.subtitle[locale]}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#1D1D1D] group-hover:underline underline-offset-4">
                  <span>{t.home.learnMore}</span>
                  <ArrowIcon size={12} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    ),
    'iraqi-honey': (
      <section className="py-12 sm:py-16 lg:py-24 bg-[#1D1D1D] text-white border-b-2 border-[#1D1D1D]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4 sm:space-y-6">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#FCBD00] text-[#1D1D1D] text-xs font-bold">
              {t.home.iraqiSubtitle}
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-editorial text-[#FCBD00] leading-tight">
              {t.home.iraqiTitle}
            </h2>
            <p className="text-sm sm:text-base text-neutral-200 leading-relaxed max-w-xl">
              {t.home.iraqiBody}
            </p>
            <div className="pt-1">
              <a
                href={buildHref('iraqi-honey')}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('iraqi-honey');
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FCBD00] text-[#1D1D1D] text-xs sm:text-sm font-bold hover:bg-[#E5AC00] transition-colors"
              >
                <span>{t.home.iraqiCta}</span>
                <ArrowIcon size={15} />
              </a>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-[#FCBD00]">
              <EditorialImage
                src={iraqiImage}
                alt={t.home.iraqiTitle}
                aspectClass="aspect-[16/10]"
              />
            </div>
          </div>
        </div>
      </section>
    ),
    pollination: (
      <section className="py-12 sm:py-16 lg:py-24 bg-[#FCBD00] border-b-2 border-[#1D1D1D]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 flex justify-center">
            <img
              src={TANEEN_BRAND.beekeeperIllustration}
              alt="النحال شريك في منصة طنين"
              className="w-full max-w-[220px] sm:max-w-[300px] lg:max-w-[340px] h-auto object-contain"
            />
          </div>
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="text-center lg:text-start">
              <span className="inline-block px-4 py-1.5 rounded-full bg-[#1D1D1D] text-[#FCBD00] text-xs font-bold mb-3">
                {t.home.pollinationSubtitle}
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1D1D1D] font-editorial">
                {t.home.pollinationTitle}
              </h2>
            </div>
            <div className="bg-white border-2 border-[#1D1D1D] rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 flex flex-col sm:flex-row gap-4 sm:gap-6 items-center">
              <div className="w-full sm:w-44 shrink-0 overflow-hidden rounded-xl sm:rounded-2xl border-2 border-[#1D1D1D]">
                <EditorialImage
                  src={pollinationImage}
                  alt={t.home.pollinationTitle}
                  aspectClass="aspect-[16/10] sm:aspect-square"
                />
              </div>
              <div className="space-y-3.5 text-center sm:text-start">
                <p className="text-sm sm:text-[15px] text-[#1D1D1D] leading-relaxed">
                  {t.home.pollinationBody}
                </p>
                <a
                  href={buildHref('pollination')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('pollination');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1D1D1D] text-white text-xs sm:text-sm font-bold hover:bg-neutral-800 transition-colors"
                >
                  <span>{t.home.pollinationCta}</span>
                  <ArrowIcon size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    ),
    articles: (
      <section className="py-12 sm:py-16 lg:py-24 bg-white border-b-2 border-[#1D1D1D]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1D] font-editorial">
              {t.home.latestArticlesTitle}
            </h2>
            <a
              href={buildHref('articles')}
              onClick={(e) => {
                e.preventDefault();
                navigate('articles');
              }}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#1D1D1D] border-b-2 border-[#FCBD00] pb-0.5 self-start sm:self-auto"
            >
              <span>{t.home.viewAllArticles}</span>
              <ArrowIcon size={14} />
            </a>
          </div>

          {articles.length === 0 ? (
            <div className="bg-[#FAF9F5] border-2 border-[#1D1D1D] rounded-2xl p-6 sm:p-8 text-sm text-[#1D1D1D] leading-relaxed">
              {t.home.latestArticlesEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {articles.map((article) => {
                const tr = article[locale];
                return (
                  <a
                    key={article.id}
                    href={buildHref(`articles/${article.slug}`)}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`articles/${article.slug}`);
                    }}
                    className="group bg-white rounded-2xl border-2 border-[#1D1D1D] overflow-hidden hover:-translate-y-0.5 transition-transform flex flex-col"
                  >
                    <EditorialImage
                      src={article.coverImage || TANEEN_IMAGES.honeycombMacro}
                      alt={tr.altText || tr.title}
                      aspectClass="aspect-[4/3]"
                    />
                    <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between border-t-2 border-[#1D1D1D]">
                      <div>
                        <div className="text-xs font-bold text-[#1D1D1D]/60 mb-1.5">
                          {resolveCategoryLabel(article.categoryId, categories, locale)}
                        </div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#1D1D1D] font-editorial group-hover:underline underline-offset-4 mb-2">
                          {tr.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed line-clamp-3">
                          {tr.excerpt}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D1D1D] mt-4">
                        <span>{t.common.readArticle}</span>
                        <ArrowIcon size={13} />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </section>
    ),
    media: (
      <section className="py-12 sm:py-16 lg:py-24 bg-[#FAF9F5] border-b-2 border-[#1D1D1D]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-8 sm:mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1D1D1D] font-editorial">
                {t.home.mediaTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#4A4A4A] mt-1">{t.home.mediaSubtitle}</p>
            </div>
            <a
              href={buildHref('library')}
              onClick={(e) => {
                e.preventDefault();
                navigate('library');
              }}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#1D1D1D] border-b-2 border-[#FCBD00] pb-0.5 self-start sm:self-auto"
            >
              <span>{t.home.visitLibrary}</span>
              <ArrowIcon size={14} />
            </a>
          </div>

          {media.length === 0 ? (
            <div className="bg-white border-2 border-[#1D1D1D] rounded-2xl p-6 sm:p-8 text-sm text-[#4A4A4A]">
              {t.home.mediaEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {media.map((item) => (
                <a
                  key={item.id}
                  href={buildHref('library')}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('library');
                  }}
                  className="group bg-white border-2 border-[#1D1D1D] rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className="relative">
                    <EditorialImage
                      src={item.thumbnailUrl || TANEEN_IMAGES.zagrosApiary}
                      alt={item.title}
                      aspectClass="aspect-[16/9]"
                    />
                    <span className="absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-[#FCBD00] border border-[#1D1D1D] text-[#1D1D1D] px-3 py-1 text-xs font-bold">
                      <Play size={12} fill="currentColor" />
                      <span>{item.mediaType}</span>
                    </span>
                  </div>
                  <div className="p-4 sm:p-5 border-t-2 border-[#1D1D1D]">
                    <h3 className="text-base font-bold text-[#1D1D1D] group-hover:underline underline-offset-4 mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#4A4A4A] line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>
    ),
  };

  return (
    <div className="bg-white overflow-x-clip">
      <SeoHead
        title={`منصة طنين – ${t.brandTagline}`}
        description={heroSubtitle}
        image={heroImage}
      />

      {orderedSections.map((key) => (
        <Fragment key={key}>{sectionsByKey[key]}</Fragment>
      ))}

      {/* 9. NEWSLETTER */}
      <section className="py-10 sm:py-14 bg-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#1D1D1D] font-editorial mb-1.5">
              {t.home.newsletterTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed flex items-start gap-2.5">
              <ShieldAlert size={18} className="shrink-0 mt-0.5 text-[#1D1D1D]" />
              <span>{t.home.newsletterNotice}</span>
            </p>
          </div>
          <a
            href={buildHref('contact')}
            onClick={(e) => {
              e.preventDefault();
              navigate('contact');
            }}
            className="px-6 py-2.5 sm:py-3 rounded-full bg-[#FCBD00] border-2 border-[#1D1D1D] text-xs sm:text-sm font-bold text-[#1D1D1D] hover:bg-[#E5AC00] transition-colors whitespace-nowrap shrink-0"
          >
            {t.nav.contact}
          </a>
        </div>
      </section>
    </div>
  );
}
