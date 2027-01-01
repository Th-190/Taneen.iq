import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { EditorialImage } from '../components/EditorialImage';
import { SeoHead } from '../components/SeoHead';
import { ShareButton } from '../components/ShareButton';
import { useRouter } from '../contexts/LocaleContext';
import { TANEEN_IMAGES } from '../data/assets';
import { resolveCategoryLabel } from '../data/categories';
import {
  fetchCategoryById,
  fetchPublishedArticleBySlug,
  fetchSourcesByIds,
} from '../data/firestoreService';
import { UI_DICT } from '../i18n/translations';
import type { ArticleRecord, CategoryRecord, ScientificSourceRecord } from '../types';

export function ArticleDetailPage() {
  const { locale, slug, navigate } = useRouter();
  const t = UI_DICT[locale];

  const [article, setArticle] = useState<ArticleRecord | null>(null);
  const [category, setCategory] = useState<CategoryRecord | null>(null);
  const [sources, setSources] = useState<ScientificSourceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setArticle(null);
    setCategory(null);
    setSources([]);

    fetchPublishedArticleBySlug(slug, locale)
      .then(async (found) => {
        if (!mounted) return;
        setArticle(found);
        if (!found) return;
        const [catDoc, linked] = await Promise.all([
          fetchCategoryById(found.categoryId).catch(() => null),
          fetchSourcesByIds(found.sourceIds || []).catch(() => []),
        ]);
        if (!mounted) return;
        setCategory(catDoc);
        setSources(linked);
      })
      .catch(() => {
        if (mounted) setArticle(null);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug, locale]);

  if (loading) {
    return (
      <div className="max-w-[1380px] mx-auto px-6 lg:px-8 py-20 text-sm text-[#525252]">
        Loading...
      </div>
    );
  }

  const tr = article?.[locale];
  if (!article || !tr || tr.status !== 'published' || !tr.title) {
    return (
      <div className="max-w-[1380px] mx-auto px-6 lg:px-8 py-20 space-y-6">
        <h1 className="text-3xl font-bold text-[#1D1D1D]">{t.common.notFoundTitle}</h1>
        <p className="text-[#525252]">{t.common.notFoundBody}</p>
        <button
          type="button"
          onClick={() => navigate('articles')}
          className="px-5 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold"
        >
          {t.home.viewAllArticles}
        </button>
      </div>
    );
  }

  const categoryLabel = resolveCategoryLabel(
    article.categoryId,
    category ? [category] : [],
    locale
  );
  const linkedSources = sources;
  const paragraphs = tr.content.split(/\n{2,}/).filter(Boolean);

  return (
    <article className="bg-white py-12 lg:py-16">
      <SeoHead
        title={tr.seoTitle || `${tr.title} – TANEEN`}
        description={tr.seoDescription || tr.excerpt}
        type="article"
        image={article.coverImage || TANEEN_IMAGES.honeycombMacro}
      />

      <div className="max-w-[920px] mx-auto px-6">
        <Breadcrumb
          items={[
            { label: t.nav.articles, path: 'articles' },
            { label: tr.title },
          ]}
        />

        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div className="space-y-3">
            <div className="text-xs text-[#525252]">{categoryLabel}</div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial leading-tight">
              {tr.title}
            </h1>
            <p className="text-lg text-[#525252] leading-relaxed">{tr.excerpt}</p>
          </div>
          <ShareButton title={tr.title} />
        </div>

        <EditorialImage
          src={article.coverImage || TANEEN_IMAGES.honeycombMacro}
          alt={tr.altText || tr.title}
          aspectClass="aspect-[16/9]"
          className="border border-[#E5E5E0] mb-10"
          priority
        />

        <div className="space-y-5 text-[16px] text-[#1D1D1D] leading-[1.9] max-w-2xl">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {linkedSources.length > 0 && (
          <div className="mt-14 pt-8 border-t border-[#E5E5E0]">
            <h2 className="text-sm font-bold text-[#1D1D1D] mb-4">{t.common.sourcesTitle}</h2>
            <ul className="space-y-3">
              {linkedSources.map((src) => (
                <li key={src.id} className="text-sm text-[#525252]">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-semibold text-[#1D1D1D] underline underline-offset-4"
                  >
                    <span>{src.title}</span>
                    <ExternalLink size={13} />
                  </a>
                  <span className="ms-2">
                    · {src.organization} {src.publishedDate ? `(${src.publishedDate})` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}
