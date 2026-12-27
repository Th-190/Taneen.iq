import { Breadcrumb } from '../components/Breadcrumb';
import { EditorialImage } from '../components/EditorialImage';
import { PollinationDiagram } from '../components/PollinationDiagram';
import { SeoHead } from '../components/SeoHead';
import { useRouter } from '../contexts/LocaleContext';
import { TANEEN_IMAGES } from '../data/assets';
import { getSectionLabel } from '../data/encyclopediaSchema';
import { POLLINATION_STATIC } from '../data/encyclopediaStaticData';
import { useEncyclopediaEntries } from '../hooks/useEncyclopediaEntries';
import { UI_DICT } from '../i18n/translations';

export function PollinationPage() {
  const { locale } = useRouter();
  const t = UI_DICT[locale];
  const remoteEntries = useEncyclopediaEntries('pollination', locale);

  const cards =
    remoteEntries.length > 0
      ? remoteEntries.map((item) => ({
          id: item.id,
          sectionLabel: getSectionLabel('pollination', item.sectionKey, locale),
          title: item.title,
          body: item.content || item.description,
        }))
      : POLLINATION_STATIC[locale].map((item) => ({
          id: item.slug,
          sectionLabel: getSectionLabel('pollination', item.sectionKey, locale),
          title: item.title,
          body: item.body,
        }));

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead
        title={`${t.nav.pollination} – TANEEN`}
        description={t.home.pollinationBody}
        image={TANEEN_IMAGES.pollinationBlossom}
      />

      <div className="max-w-[1380px] mx-auto px-6 lg:px-8 space-y-14">
        <div>
          <Breadcrumb items={[{ label: t.nav.pollination }]} />
          <div className="border-b border-[#E5E5E0] pb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-3">
              {t.nav.pollination}
            </h1>
            <p className="text-base text-[#525252] max-w-2xl leading-relaxed">
              {t.home.pollinationBody}
            </p>
          </div>
        </div>

        {/* Interactive Scientific Pollen Transfer Diagram */}
        <PollinationDiagram locale={locale} />

        {/* Editorial Split */}
        <section className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <EditorialImage
              src={TANEEN_IMAGES.pollinationBlossom}
              alt={t.nav.pollination}
              aspectClass="aspect-[4/3]"
              className="border border-[#E5E5E0]"
            />
          </div>
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
            {cards.map((card, idx) => (
              <div key={card.id} className="border border-[#E5E5E0] p-6 space-y-3 bg-white">
                <span className="text-xs text-[#525252] tabular-nums block">
                  {String(idx + 1).padStart(2, '0')} · {card.sectionLabel}
                </span>
                <h2 className="text-lg font-bold text-[#1D1D1D]">{card.title}</h2>
                <p className="text-sm text-[#525252] leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
