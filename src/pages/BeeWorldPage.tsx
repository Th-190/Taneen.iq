import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { EditorialImage } from '../components/EditorialImage';
import { SeoHead } from '../components/SeoHead';
import { ShareButton } from '../components/ShareButton';
import { useRouter } from '../contexts/LocaleContext';
import { TANEEN_IMAGES } from '../data/assets';
import { BEE_WORLD_TOPICS } from '../data/editorialContent';
import { fetchSourcesByIds } from '../data/firestoreService';
import { useEncyclopediaEntries } from '../hooks/useEncyclopediaEntries';
import { UI_DICT } from '../i18n/translations';
import type { ScientificSourceRecord } from '../types';

interface DisplayTopic {
  slug: string;
  image: string;
  title: string;
  summary: string;
  body: string[];
  facts: string[];
  sourceLabel: string;
  sourceUrl: string;
  sourceIds: string[];
}

export function BeeWorldPage() {
  const { locale, slug, navigate } = useRouter();
  const t = UI_DICT[locale];
  const [search, setSearch] = useState('');
  const [linkedSources, setLinkedSources] = useState<ScientificSourceRecord[]>([]);

  const remoteEntries = useEncyclopediaEntries('bee-world', locale);

  const topics: DisplayTopic[] = useMemo(() => {
    if (remoteEntries.length > 0) {
      return remoteEntries.map((entry) => ({
        slug: entry.slug,
        image: entry.coverImage || TANEEN_IMAGES.heroBee,
        title: entry.title,
        summary: entry.description,
        body: entry.content
          .split(/\n{2,}/)
          .map((p) => p.trim())
          .filter(Boolean),
        facts: entry.facts || [],
        sourceLabel: entry.sourceLabel || '',
        sourceUrl: entry.sourceUrl || '',
        sourceIds: entry.sourceIds || [],
      }));
    }

    return BEE_WORLD_TOPICS.map((item) => ({
      slug: item.slug,
      image: item.image,
      title: item.title[locale],
      summary: item.summary[locale],
      body: item.body[locale],
      facts: item.facts[locale],
      sourceLabel: item.sourceLabel[locale],
      sourceUrl: item.sourceUrl,
      sourceIds: [],
    }));
  }, [remoteEntries, locale]);

  const activeTopic = topics.find((item) => item.slug === slug) || topics[0];

  useEffect(() => {
    let active = true;
    const ids = activeTopic?.sourceIds || [];
    if (ids.length === 0) {
      setLinkedSources([]);
      return;
    }
    fetchSourcesByIds(ids)
      .then((res) => {
        if (active) setLinkedSources(res);
      })
      .catch(() => {
        if (active) setLinkedSources([]);
      });
    return () => {
      active = false;
    };
  }, [activeTopic]);

  const filtered = topics.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q)
    );
  });

  const related = topics.filter((item) => item.slug !== activeTopic.slug).slice(0, 3);

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead
        title={`${activeTopic.title} | ${t.nav.beeWorld} – TANEEN`}
        description={activeTopic.summary}
        image={activeTopic.image}
      />

      <div className="max-w-[1380px] mx-auto px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: t.nav.beeWorld, path: 'bee-world' },
            ...(slug ? [{ label: activeTopic.title }] : []),
          ]}
        />

        <div className="border-b border-[#E5E5E0] pb-8 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-3">
              {t.nav.beeWorld}
            </h1>
            <p className="text-base text-[#525252] max-w-2xl leading-relaxed">
              {t.home.beeWorldSubtitle}
            </p>
          </div>
          <div className="relative w-full md:w-72 shrink-0">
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

        <div className="grid lg:grid-cols-12 gap-6 lg:gap-10">
          {/* Chapter Index Rail: horizontal scrollable pills on mobile, vertical rail on desktop */}
          <aside className="lg:col-span-4 xl:col-span-3 flex lg:flex-col gap-2 lg:gap-1 overflow-x-auto pb-2 lg:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
            {filtered.map((item, idx) => {
              const isSelected = item.slug === activeTopic.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => navigate(`bee-world/${item.slug}`)}
                  className={`text-start px-4 py-2.5 lg:py-3 rounded-full lg:rounded-none border-2 lg:border-0 lg:border-b border-[#1D1D1D] lg:border-[#E5E5E0] flex items-center gap-2.5 lg:gap-3 transition-colors whitespace-nowrap lg:whitespace-normal shrink-0 lg:w-full ${
                    isSelected
                      ? 'bg-[#FCBD00] lg:bg-[#1D1D1D] text-[#1D1D1D] lg:text-white font-bold'
                      : 'bg-white text-[#1D1D1D] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <span
                    className={`text-xs tabular-nums ${
                      isSelected ? 'text-[#1D1D1D] lg:text-[#FCBD00]' : 'text-[#525252]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-xs sm:text-sm leading-snug">{item.title}</span>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-sm text-[#525252] py-6">{t.common.noResults}</p>
            )}
          </aside>

          {/* Encyclopedia Reading Canvas */}
          <article className="lg:col-span-8 xl:col-span-9 space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-[#1D1D1D] font-editorial mb-3">
                  {activeTopic.title}
                </h2>
                <p className="text-lg text-[#525252] leading-relaxed max-w-3xl">
                  {activeTopic.summary}
                </p>
              </div>
              <ShareButton title={activeTopic.title} />
            </div>

            <EditorialImage
              src={activeTopic.image}
              alt={activeTopic.title}
              aspectClass="aspect-[16/9]"
              className="border border-[#E5E5E0]"
            />

            <div className="max-w-2xl space-y-5 text-[16px] text-[#1D1D1D] leading-[1.85]">
              {activeTopic.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            {/* Scientific Facts Block */}
            {activeTopic.facts.length > 0 && (
              <div className="bg-[#FAF9F6] border border-[#E5E5E0] p-6 md:p-8 max-w-3xl">
                <h3 className="text-sm font-bold text-[#1D1D1D] mb-4">
                  {t.common.scientificNote}
                </h3>
                <ul className="space-y-3 text-sm text-[#525252] leading-relaxed list-disc list-inside">
                  {activeTopic.facts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Verified Sources */}
            {(activeTopic.sourceUrl || linkedSources.length > 0) && (
              <div className="border-t border-[#E5E5E0] pt-6 max-w-3xl space-y-2">
                <h3 className="text-xs font-bold text-[#525252] mb-2">{t.common.sourcesTitle}</h3>
                {activeTopic.sourceUrl && (
                  <a
                    href={activeTopic.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D1D1D] underline underline-offset-4 hover:opacity-75"
                  >
                    <span>{activeTopic.sourceLabel || activeTopic.sourceUrl}</span>
                    <ExternalLink size={14} />
                  </a>
                )}
                {linkedSources.map((src) => (
                  <div key={src.id}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D1D1D] underline underline-offset-4 hover:opacity-75"
                    >
                      <span>{src.title} — {src.organization}</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                ))}
              </div>
            )}

            {/* Related Topics */}
            <div className="border-t border-[#E5E5E0] pt-10">
              <h3 className="text-lg font-bold text-[#1D1D1D] mb-5">{t.common.relatedTopics}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {related.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => navigate(`bee-world/${item.slug}`)}
                    className="text-start border border-[#E5E5E0] p-5 hover:border-[#1D1D1D] transition-colors bg-white"
                  >
                    <div className="text-sm font-bold text-[#1D1D1D] mb-2">
                      {item.title}
                    </div>
                    <p className="text-xs text-[#525252] leading-relaxed line-clamp-2">
                      {item.summary}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
