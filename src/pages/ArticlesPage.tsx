import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { EditorialImage } from '../components/EditorialImage';
import { SeoHead } from '../components/SeoHead';
import { useRouter } from '../contexts/LocaleContext';
import { TANEEN_IMAGES } from '../data/assets';
import { resolveCategoryLabel } from '../data/categories';
import { fetchCategories, fetchPublishedArticles } from '../data/firestoreService';
import { UI_DICT } from '../i18n/translations';
import type { ArticleRecord, CategoryRecord } from '../types';

export function ArticlesPage() {
  const { locale, dir, navigate, buildHref } = useRouter();
  const t = UI_DICT[locale];
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCat, setActiveCat] = useState('all');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      fetchPublishedArticles(50).catch(() => []),
      fetchCategories().catch(() => []),
    ])
      .then(([arts, cats]) => {
        if (!mounted) return;
        setArticles(arts);
        setCategories(cats);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = articles.filter((a) => {
    const tr = a[locale];
    if (!tr || tr.status !== 'published' || !tr.title) return false;
    const catOk = activeCat === 'all' || a.categoryId === activeCat;
    const q = search.trim().toLowerCase();
    const searchOk =
      !q ||
      tr.title.toLowerCase().includes(q) ||
      tr.excerpt.toLowerCase().includes(q);
    return catOk && searchOk;
  });

  const getCategoryLabel = (catId: string) =>
    resolveCategoryLabel(catId, categories, locale);

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead
        title={`${t.nav.articles} – TANEEN`}
        description={t.home.latestArticlesTitle}
      />

      <div className="max-w-[1380px] mx-auto px-6 lg:px-8 space-y-10">
        <div>
          <Breadcrumb items={[{ label: t.nav.articles }]} />
          <div className="border-b border-[#E5E5E0] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-2">
                {t.nav.articles}
              </h1>
              <p className="text-base text-[#525252]">{t.home.latestArticlesTitle}</p>
            </div>
            <div className="relative w-full md:w-72">
              <Search
                size={16}
                className="absolute top-1/2 -translate-y-1/2 start-3 text-[#525252]"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.common.searchPlaceholder}
                className="w-full ps-9 pe-3 py-2.5 text-sm border border-[#E5E5E0] bg-[#FAF9F6] focus:bg-white focus:border-[#1D1D1D] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Category Filters */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCat('all')}
              className={`px-4 py-2 text-xs font-semibold border transition-colors ${
                activeCat === 'all'
                  ? 'bg-[#1D1D1D] text-white border-[#1D1D1D]'
                  : 'bg-white text-[#525252] border-[#E5E5E0]'
              }`}
            >
              {t.common.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`px-4 py-2 text-xs font-semibold border transition-colors ${
                  activeCat === cat.id
                    ? 'bg-[#1D1D1D] text-white border-[#1D1D1D]'
                    : 'bg-white text-[#525252] border-[#E5E5E0]'
                }`}
              >
                {getCategoryLabel(cat.id)}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-sm text-[#525252]">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-[#FAF9F6] border border-[#E5E5E0] p-10 text-sm text-[#525252] leading-relaxed">
            {t.home.latestArticlesEmpty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((article) => {
              const tr = article[locale];
              return (
                <a
                  key={article.id}
                  href={buildHref(`articles/${article.slug}`)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`articles/${article.slug}`);
                  }}
                  className="group border border-[#E5E5E0] bg-white hover:border-[#1D1D1D] transition-colors flex flex-col"
                >
                  <EditorialImage
                    src={article.coverImage || TANEEN_IMAGES.honeycombMacro}
                    alt={tr.altText || tr.title}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-[#525252] mb-2">
                        {getCategoryLabel(article.categoryId)}
                      </div>
                      <h2 className="text-lg font-bold text-[#1D1D1D] group-hover:underline underline-offset-4 mb-2">
                        {tr.title}
                      </h2>
                      <p className="text-sm text-[#525252] leading-relaxed line-clamp-3">
                        {tr.excerpt}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D1D1D] mt-5">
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
    </div>
  );
}
