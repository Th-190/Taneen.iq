import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { SeoHead } from '../components/SeoHead';
import { ShareButton } from '../components/ShareButton';
import { useRouter } from '../contexts/LocaleContext';
import { GLOSSARY_ITEMS, MYTH_FACT_ITEMS } from '../data/editorialContent';
import { getSectionLabel } from '../data/encyclopediaSchema';
import { useEncyclopediaEntries } from '../hooks/useEncyclopediaEntries';
import { UI_DICT } from '../i18n/translations';
import type { Locale } from '../types';

const LABELS: Record<
  Locale,
  { subtitle: string; mythSection: string; reveal: string; hide: string; glossaryTitle: string }
> = {
  ar: {
    subtitle: 'اختبر معلوماتك العلمية حول النحل والعسل عبر بطاقات تفاعلية قابلة للمشاركة ومعجم مصطلحات مبسّط.',
    mythSection: 'خرافة أم حقيقة؟',
    reveal: 'اعرض الإجابة العلمية',
    hide: 'إخفاء الإجابة',
    glossaryTitle: 'مصطلحات علمية أساسية',
  },
  ku: {
    subtitle: 'زانیارییەکانت دەربارەی هەنگ و هەنگوین تاقی بکەرەوە لە ڕێگەی کارتی ئەفسانە یان ڕاستی و فەرهەنگی زانستی.',
    mythSection: 'ئەفسانەیە یان ڕاستییە؟',
    reveal: 'وەڵامی زانستی ببینە',
    hide: 'شاردنەوەی وەڵام',
    glossaryTitle: 'زاراوە زانستییە سەرەکییەکان',
  },
  en: {
    subtitle: 'Explore evidence-based answers to common honey myths and browse essential apiculture terminology.',
    mythSection: 'Myth or Fact?',
    reveal: 'Reveal scientific answer',
    hide: 'Hide answer',
    glossaryTitle: 'Scientific Glossary',
  },
};

export function KnowledgePage() {
  const { locale } = useRouter();
  const t = UI_DICT[locale];
  const l = LABELS[locale];
  const remoteEntries = useEncyclopediaEntries('knowledge', locale);

  const mythItems = useMemo(() => {
    const remote = remoteEntries.filter((e) => e.sectionKey === 'myth-fact');
    if (remote.length > 0) {
      return remote.map((e) => ({
        id: e.slug,
        question: e.title,
        verdict: e.verdict || e.description,
        explanation: e.content,
      }));
    }
    return MYTH_FACT_ITEMS.map((item) => ({
      id: item.id,
      question: item.question[locale],
      verdict: item.verdict[locale],
      explanation: item.explanation[locale],
    }));
  }, [remoteEntries, locale]);

  const glossaryItems = useMemo(() => {
    const remote = remoteEntries.filter((e) => e.sectionKey === 'glossary');
    if (remote.length > 0) {
      return remote.map((e) => ({
        id: e.id,
        term: e.title,
        definition: e.content || e.description,
      }));
    }
    return GLOSSARY_ITEMS.map((g, idx) => ({
      id: `static-g-${idx}`,
      term: g.term[locale],
      definition: g.definition[locale],
    }));
  }, [remoteEntries, locale]);

  const didYouKnowItems = remoteEntries.filter((e) => e.sectionKey === 'did-you-know');
  const faqItems = remoteEntries.filter((e) => e.sectionKey === 'faq');
  const studyItems = remoteEntries.filter((e) => e.sectionKey === 'studies');

  const [revealedIds, setRevealedIds] = useState<string[]>([MYTH_FACT_ITEMS[0].id]);

  const toggle = (id: string) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead title={`${t.nav.knowledge} – TANEEN`} description={l.subtitle} />

      <div className="max-w-[1380px] mx-auto px-6 lg:px-8 space-y-16">
        <div>
          <Breadcrumb items={[{ label: t.nav.knowledge }]} />
          <div className="border-b border-[#E5E5E0] pb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-3">
              {t.nav.knowledge}
            </h1>
            <p className="text-base text-[#525252] max-w-2xl leading-relaxed">{l.subtitle}</p>
          </div>
        </div>

        {/* Did You Know (shown when published in Firestore) */}
        {didYouKnowItems.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial">
              {getSectionLabel('knowledge', 'did-you-know', locale)}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {didYouKnowItems.map((item, idx) => (
                <div key={item.id} className="border border-[#E5E5E0] bg-[#FAF9F6] p-6 space-y-2">
                  <span className="text-xs text-[#525252] tabular-nums block">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-base font-bold text-[#1D1D1D]">{item.title}</h3>
                  <p className="text-sm text-[#525252] leading-relaxed">{item.content || item.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Interactive Myth vs Fact Cards */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial">{l.mythSection}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {mythItems.map((item, idx) => {
              const isOpen = revealedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="border border-[#E5E5E0] bg-[#FAF9F6] p-6 md:p-7 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="text-xs text-[#525252] tabular-nums">
                        {String(idx + 1).padStart(2, '0')} · {l.mythSection}
                      </span>
                      <ShareButton title={item.question} />
                    </div>
                    <h3 className="text-lg font-bold text-[#1D1D1D] leading-snug">
                      {item.question}
                    </h3>
                  </div>

                  {isOpen && (
                    <div className="bg-white border border-[#E5E5E0] p-5 space-y-2">
                      <div className="text-xs font-bold text-[#1D1D1D]">
                        {item.verdict}
                      </div>
                      <p className="text-sm text-[#525252] leading-relaxed">
                        {item.explanation}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    className={`inline-flex items-center justify-between w-full px-4 py-2.5 text-xs font-semibold border transition-colors ${
                      isOpen
                        ? 'bg-white text-[#1D1D1D] border-[#1D1D1D]'
                        : 'bg-[#1D1D1D] text-white border-[#1D1D1D] hover:bg-neutral-800'
                    }`}
                  >
                    <span>{isOpen ? l.hide : l.reveal}</span>
                    {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Q&A (shown when published in Firestore) */}
        {faqItems.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial">
              {getSectionLabel('knowledge', 'faq', locale)}
            </h2>
            <div className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
              {faqItems.map((item) => (
                <div key={item.id} className="py-5 space-y-2">
                  <h3 className="text-base font-bold text-[#1D1D1D]">{item.title}</h3>
                  <p className="text-sm text-[#525252] leading-relaxed">{item.content || item.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Glossary */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial">{l.glossaryTitle}</h2>
          <div className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
            {glossaryItems.map((g) => (
              <div key={g.id} className="py-5 grid md:grid-cols-12 gap-3 md:gap-8">
                <dt className="md:col-span-4 font-bold text-[#1D1D1D] text-base">
                  {g.term}
                </dt>
                <dd className="md:col-span-8 text-sm text-[#525252] leading-relaxed">
                  {g.definition}
                </dd>
              </div>
            ))}
          </div>
        </section>

        {/* Simplified Studies (shown when published in Firestore) */}
        {studyItems.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial">
              {getSectionLabel('knowledge', 'studies', locale)}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {studyItems.map((item) => (
                <div key={item.id} className="border border-[#E5E5E0] p-6 space-y-2 bg-white">
                  <h3 className="text-base font-bold text-[#1D1D1D]">{item.title}</h3>
                  <p className="text-xs text-[#525252]">{item.description}</p>
                  <p className="text-sm text-[#1D1D1D] leading-relaxed pt-1">{item.content}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
