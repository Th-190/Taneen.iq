import { Breadcrumb } from '../components/Breadcrumb';
import { EditorialImage } from '../components/EditorialImage';
import { SeoHead } from '../components/SeoHead';
import { useRouter } from '../contexts/LocaleContext';
import { TANEEN_IMAGES } from '../data/assets';
import { getSectionLabel } from '../data/encyclopediaSchema';
import { IRAQI_HONEY_STATIC } from '../data/encyclopediaStaticData';
import { useEncyclopediaEntries } from '../hooks/useEncyclopediaEntries';
import { UI_DICT } from '../i18n/translations';

export function IraqiHoneyPage() {
  const { locale, navigate, buildHref } = useRouter();
  const t = UI_DICT[locale];
  const copy = IRAQI_HONEY_STATIC[locale];
  const remoteEntries = useEncyclopediaEntries('iraqi-honey', locale);

  const historyEntry = remoteEntries.find((e) => e.sectionKey === 'history');
  const labEntries = remoteEntries.filter((e) => e.sectionKey === 'lab-tests');
  const storageEntry = remoteEntries.find((e) => e.sectionKey === 'storage');

  const floraEntries = remoteEntries.filter(
    (e) => e.sectionKey === 'nectar-sources' || e.sectionKey === 'flowering-plants'
  );
  const storyEntries = remoteEntries.filter((e) => e.sectionKey === 'beekeeper-stories');
  const extraQualityEntries = remoteEntries.filter(
    (e) => e.sectionKey === 'quality' || e.sectionKey === 'adulteration'
  );

  const displayHistoryTitle = historyEntry?.title || copy.historyTitle;
  const displayHistoryBody = historyEntry?.content || copy.historyBody;
  const displaySubtitle = historyEntry?.description || copy.subtitle;
  const displayHeroImage = historyEntry?.coverImage || TANEEN_IMAGES.zagrosApiary;

  const displayTests =
    labEntries.length > 0
      ? labEntries.map((e) => ({ label: e.title, desc: e.description || e.content }))
      : copy.tests.map((test) => ({ label: test.label, desc: test.desc }));

  const displayStorageTitle = storageEntry?.title || copy.storageTitle;
  const displayStorageBody = storageEntry?.content || copy.storageBody;

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead
        title={`${t.nav.iraqiHoney} – TANEEN`}
        description={displaySubtitle}
        image={displayHeroImage}
      />

      <div className="max-w-[1380px] mx-auto px-6 lg:px-8 space-y-16">
        <div>
          <Breadcrumb items={[{ label: t.nav.iraqiHoney }]} />
          <div className="border-b border-[#E5E5E0] pb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-3">
              {t.nav.iraqiHoney}
            </h1>
            <p className="text-base text-[#525252] max-w-2xl leading-relaxed">{displaySubtitle}</p>
          </div>
        </div>

        {/* Hero Split */}
        <section className="grid lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7">
            <EditorialImage
              src={displayHeroImage}
              alt={t.nav.iraqiHoney}
              aspectClass="aspect-[16/10] lg:h-full"
              className="border border-[#E5E5E0]"
              priority
            />
          </div>
          <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
            <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial">
              {displayHistoryTitle}
            </h2>
            <p className="text-[15px] text-[#525252] leading-[1.85]">{displayHistoryBody}</p>
            <EditorialImage
              src={TANEEN_IMAGES.iraqiHoneyJar}
              alt={t.home.iraqiTitle}
              aspectClass="aspect-[16/9]"
              className="border border-[#E5E5E0] mt-2"
            />
          </div>
        </section>

        {/* Laboratory Quality Standards */}
        <section className="bg-[#FAF9F6] border border-[#E5E5E0] p-8 md:p-10 space-y-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial mb-3">
              {copy.qualityTitle}
            </h2>
            <p className="text-[15px] text-[#525252] leading-relaxed">{copy.qualityIntro}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayTests.map((test, idx) => (
              <div key={idx} className="bg-white border border-[#E5E5E0] p-6 space-y-2">
                <span className="text-xs text-[#525252] tabular-nums block">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="text-base font-bold text-[#1D1D1D]">{test.label}</h3>
                <p className="text-sm text-[#525252] leading-relaxed">{test.desc}</p>
              </div>
            ))}
          </div>

          {extraQualityEntries.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {extraQualityEntries.map((item) => (
                <div key={item.id} className="bg-white border border-[#E5E5E0] p-6 space-y-2">
                  <span className="text-xs text-[#525252] block">
                    {getSectionLabel('iraqi-honey', item.sectionKey, locale)}
                  </span>
                  <h3 className="text-base font-bold text-[#1D1D1D]">{item.title}</h3>
                  <p className="text-sm text-[#525252] leading-relaxed">{item.content}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Transparent Admin-managed Data Spaces */}
        <section className="grid md:grid-cols-2 gap-8">
          <div className="border border-[#E5E5E0] p-8 space-y-4">
            <h2 className="text-xl font-bold text-[#1D1D1D]">{copy.floraTitle}</h2>
            {floraEntries.length === 0 ? (
              <p className="text-sm text-[#525252] leading-relaxed">{copy.floraNote}</p>
            ) : (
              <div className="space-y-4">
                {floraEntries.map((item) => (
                  <div key={item.id} className="border-t border-[#E5E5E0] pt-4 first:border-t-0 first:pt-0 space-y-1.5">
                    <span className="text-xs text-[#525252] block">
                      {getSectionLabel('iraqi-honey', item.sectionKey, locale)}
                    </span>
                    <h3 className="text-base font-bold text-[#1D1D1D]">{item.title}</h3>
                    <p className="text-sm text-[#525252] leading-relaxed">{item.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="border border-[#E5E5E0] p-8 space-y-4">
            <h2 className="text-xl font-bold text-[#1D1D1D]">{copy.beekeepersTitle}</h2>
            {storyEntries.length === 0 ? (
              <p className="text-sm text-[#525252] leading-relaxed">{copy.beekeepersNote}</p>
            ) : (
              <div className="space-y-4">
                {storyEntries.map((item) => (
                  <div key={item.id} className="border-t border-[#E5E5E0] pt-4 first:border-t-0 first:pt-0 space-y-1.5">
                    <h3 className="text-base font-bold text-[#1D1D1D]">{item.title}</h3>
                    <p className="text-sm text-[#525252] leading-relaxed">{item.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Storage & Collaboration Callout */}
        <section className="bg-[#1D1D1D] text-white p-8 md:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-2xl font-bold font-editorial">{displayStorageTitle}</h2>
            <p className="text-sm text-neutral-300 leading-relaxed">{displayStorageBody}</p>
          </div>
          <a
            href={buildHref('contact')}
            onClick={(e) => {
              e.preventDefault();
              navigate('contact');
            }}
            className="px-6 py-3.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold hover:bg-[#E5AC00] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            {copy.verifiedCta}
          </a>
        </section>
      </div>
    </div>
  );
}
