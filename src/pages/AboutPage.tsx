import { Breadcrumb } from '../components/Breadcrumb';
import { SeoHead } from '../components/SeoHead';
import { useRouter } from '../contexts/LocaleContext';
import { UI_DICT } from '../i18n/translations';
import type { Locale } from '../types';

const ABOUT_COPY: Record<
  Locale,
  {
    visionTitle: string;
    visionBody: string;
    missionTitle: string;
    missionBody: string;
    policyTitle: string;
    policyItems: string[];
    identityTitle: string;
    colors: { name: string; hex: string; role: string }[];
  }
> = {
  ar: {
    visionTitle: 'رؤيتنا ورسالتنا',
    visionBody:
      'أن تكون طنين المرجع الرقمي العراقي الموثوق للوعي العلمي بعالم النحل ومنتجاته ودور الملقحات في الزراعة والبيئة، بلغات العراق الرئيسية والعالمية: العربية والكردية والإنجليزية.',
    missionTitle: 'الرسالة الأساسية',
    missionBody:
      'من عالم النحل، إلى قيمة العسل العراقي — تبسيط المعرفة العلمية، وإبراز أهمية التلقيح، وتقديم محتوى موثق يخدم النحال والطالب والباحث والمستهلك.',
    policyTitle: 'منهجنا العلمي وسياسة النشر',
    policyItems: [
      'عدم اختلاق مراجع أو إحصائيات أو دراسات غير موجودة.',
      'الفصل الواضح بين الحقائق العلمية والادعاءات التسويقية.',
      'بيان حدود الأدلة العلمية وعدم تقديم منتجات النحل كعلاجات مضمونة.',
      'ربط المقالات المنشورة بمصادر علمية قابلة للتحقق ومراجعتها قبل النشر.',
    ],
    identityTitle: 'الهوية البصرية لـ TANEEN',
    colors: [
      { name: 'الأصفر العسلي', hex: '#FCBD00', role: 'الأزرار الرئيسية والتفاصيل البارزة' },
      { name: 'الأسود الحبري', hex: '#1D1D1D', role: 'العناوين والنصوص والهيكل الأساسي' },
      { name: 'الأبيض النقي', hex: '#FFFFFF', role: 'الخلفيات ومساحات القراءة الهادئة' },
    ],
  },
  ku: {
    visionTitle: 'دیدگا و پەیاممان',
    visionBody:
      'تەنین ببێتە سەرچاوەیەکی زانستی متمانەپێکراوی عێراقی دەربارەی جیهانی هەنگ و بەرهەمەکانی و ڕۆڵی گەردەکردن لە ژینگەدا، بە سێ زمانی عەرەبی و کوردی و ئینگلیزی.',
    missionTitle: 'پەیامی سەرەکی',
    missionBody:
      'لە جیهانی هەنگەوە، بۆ بەهای هەنگوینی عێراقی — سادەکردنەوەی زانست و خزمەتکردنی هەنگەوانان و قوتابیان و توێژەران.',
    policyTitle: 'ڕێبازی زانستی و سیاسەتی بڵاوکردنەوە',
    policyItems: [
      'دروستنەکردنی هیچ سەرچاوە یان ئامارێکی ناڕاست.',
      'جیاکردنەوەی ڕاستییە زانستییەکان لە بانگەشە بازرگانییەکان.',
      'ڕوونکردنەوەی سنووری بەڵگە زانستییەکان و دوورکەوتنەوە لە بانگەشەی پزیشکی ناڕاست.',
      'بەستنەوەی وتارەکان بە سەرچاوەی پشتڕاستکراوەوە.',
    ],
    identityTitle: 'ناسنامەی بینراوی TANEEN',
    colors: [
      { name: 'زەردی هەنگوینی', hex: '#FCBD00', role: 'دوگمە سەرەکییەکان و وردەکاری گرنگ' },
      { name: 'ڕەش', hex: '#1D1D1D', role: 'سەردێڕ و نووسینەکان' },
      { name: 'سپی', hex: '#FFFFFF', role: 'پاشبنەما و بۆشایی خوێندنەوە' },
    ],
  },
  en: {
    visionTitle: 'Vision & Purpose',
    visionBody:
      'To build Iraq’s trusted trilingual digital reference for honeybee biology, bee products, pollinator conservation, and verifiable Iraqi honey knowledge across Arabic, Kurdish, and English.',
    missionTitle: 'Core Mission',
    missionBody:
      'From the world of bees, to the value of Iraqi honey — simplifying scientific literacy for beekeepers, students, researchers, farmers, and consumers.',
    policyTitle: 'Scientific Content Policy',
    policyItems: [
      'Never fabricate references, statistics, or regional production figures.',
      'Clearly separate verified scientific facts from commercial marketing claims.',
      'State transparently when clinical evidence is limited or insufficient.',
      'Link published articles to verifiable institutional and peer-reviewed sources.',
    ],
    identityTitle: 'TANEEN Visual Identity',
    colors: [
      { name: 'Honey Yellow', hex: '#FCBD00', role: 'Primary actions and focal highlights' },
      { name: 'Editorial Ink', hex: '#1D1D1D', role: 'Headlines, prose, and primary structure' },
      { name: 'Paper White', hex: '#FFFFFF', role: 'Clean backgrounds and reading space' },
    ],
  },
};

export function AboutPage() {
  const { locale } = useRouter();
  const t = UI_DICT[locale];
  const copy = ABOUT_COPY[locale];

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead
        title={`${t.nav.about} – TANEEN`}
        description="TANEEN is an Iraqi educational platform dedicated to raising awareness about bees, honey, and bee products."
      />

      <div className="max-w-[1180px] mx-auto px-6 lg:px-8 space-y-14">
        <div>
          <Breadcrumb items={[{ label: t.nav.about }]} />
          <div className="border-b border-[#E5E5E0] pb-8 space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial">
              {t.nav.about}
            </h1>
            <p className="text-lg text-[#1D1D1D] leading-relaxed max-w-3xl" dir="ltr">
              TANEEN is an Iraqi educational platform dedicated to raising awareness about bees, honey, and bee products. We aim to simplify scientific knowledge, highlight the importance of pollinators, and showcase the value of Iraqi honey.
            </p>
          </div>
        </div>

        <section className="grid md:grid-cols-2 gap-8">
          <div className="border border-[#E5E5E0] p-8 space-y-3 bg-[#FAF9F6]">
            <h2 className="text-xl font-bold text-[#1D1D1D]">{copy.visionTitle}</h2>
            <p className="text-[15px] text-[#525252] leading-relaxed">{copy.visionBody}</p>
          </div>
          <div className="border border-[#E5E5E0] p-8 space-y-3 bg-[#FAF9F6]">
            <h2 className="text-xl font-bold text-[#1D1D1D]">{copy.missionTitle}</h2>
            <p className="text-[15px] text-[#525252] leading-relaxed">{copy.missionBody}</p>
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial">{copy.policyTitle}</h2>
          <ul className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
            {copy.policyItems.map((item, idx) => (
              <li key={idx} className="py-4 flex items-start gap-4 text-[15px] text-[#1D1D1D]">
                <span className="text-xs font-semibold text-[#525252] tabular-nums mt-1">
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-[#1D1D1D] font-editorial">
            {copy.identityTitle}
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="bg-[#FCBD00] border-2 border-[#1D1D1D] rounded-2xl p-8 flex items-center justify-center">
              <img
                src="/src/assets/brand/taneen-lockup-yellow-solid.png"
                alt="شعار منصة طنين على الخلفية الصفراء"
                className="h-44 w-auto object-contain"
              />
            </div>
            <div className="bg-[#1D1D1D] border-2 border-[#1D1D1D] rounded-2xl p-8 flex items-center justify-center">
              <img
                src="/src/assets/brand/taneen-lockup-dark-solid.png"
                alt="شعار منصة طنين على الخلفية الداكنة"
                className="h-44 w-auto object-contain"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {copy.colors.map((c) => (
              <div key={c.hex} className="border-2 border-[#1D1D1D] rounded-2xl overflow-hidden">
                <div
                  className="h-24 border-b-2 border-[#1D1D1D]"
                  style={{ backgroundColor: c.hex }}
                />
                <div className="p-5 space-y-1 bg-white">
                  <div className="text-sm font-bold text-[#1D1D1D]">{c.name}</div>
                  <div className="text-xs text-[#4A4A4A] tabular-nums">{c.hex}</div>
                  <p className="text-xs text-[#4A4A4A] pt-1">{c.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
