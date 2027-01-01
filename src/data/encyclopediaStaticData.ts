import { TANEEN_IMAGES } from './assets';
import {
  BEE_WORLD_TOPICS,
  GLOSSARY_ITEMS,
  MYTH_FACT_ITEMS,
} from './editorialContent';
import type { EncyclopediaDomain, Locale, PublishStatus } from '../types';

export interface IraqiHoneyStaticCopy {
  subtitle: string;
  historyTitle: string;
  historyBody: string;
  qualityTitle: string;
  qualityIntro: string;
  tests: { slug: string; label: string; desc: string }[];
  floraTitle: string;
  floraNote: string;
  beekeepersTitle: string;
  beekeepersNote: string;
  storageTitle: string;
  storageBody: string;
  verifiedCta: string;
}

export const IRAQI_HONEY_STATIC: Record<Locale, IraqiHoneyStaticCopy> = {
  ar: {
    subtitle:
      'ملف معرفي يسلط الضوء على تاريخ تربية النحل في العراق، معايير الفحص المخبري، ومصادر الرحيق الطبيعية وفق بيانات موثقة فقط.',
    historyTitle: 'تاريخ تربية النحل في بلاد الرافدين',
    historyBody:
      'تُعد بلاد الرافدين من أقدم الحضارات التي عرفت العسل واستخدمته في الغذاء والطقوس والكتابة المسمارية. استمر هذا الإرث عبر قرون في القرى الجبلية شمال العراق وعلى ضفاف نهري دجلة والفرات وفي الواحات والبساتين.',
    qualityTitle: 'جودة العسل والفحوصات المختبرية المعتمدة',
    qualityIntro:
      'لا تكفي الاختبارات المنزلية أو لون العسل لإثبات النقاء والجودة. يعتمد التقييم العلمي على فحوص مخبرية معيارية (مثل مواصفات الدستور الغذائي الدولي Codex Alimentarius):',
    tests: [
      { slug: 'lab-moisture', label: 'نسبة الرطوبة', desc: 'تساعد في التنبؤ باستقرار العسل ومقاومته للتخمر.' },
      { slug: 'lab-hmf', label: 'مؤشر HMF', desc: 'يعكس مدى تعرض العسل للحرارة العالية أو التخزين الطويل.' },
      { slug: 'lab-diastase', label: 'نشاط الإنزيمات (الدياستاز)', desc: 'مؤشر إضافي على سلامة العسل وعدم تسخينه بشكل مفرط.' },
      { slug: 'lab-pollen', label: 'تحليل حبوب اللقاح (Melissopalynology)', desc: 'يساعد في التحقق من المصدر النباتي والبيئي للعسل.' },
    ],
    floraTitle: 'مصادر الرحيق ومناطق تربية النحل في العراق',
    floraNote:
      'حرصاً على الدقة العلمية وعدم اختلاق إحصائيات أو قوائم غير مراجعة، تُضاف بيانات المناطق، والغطاء النباتي الموسمي، وأنواع العسل العراقي الموثقة تدريجياً عبر لوحة الإدارة فور استكمال مراجعتها مع المختصين والنحالين.',
    beekeepersTitle: 'النحالون العراقيون وقصصهم',
    beekeepersNote:
      'خُصصت هذه المساحة لتوثيق مقابلات وتجارب النحالين العراقيين من مختلف المحافظات. ستُعرض القصص والمقابلات المرئية هنا فور إضافتها ونشرها عبر لوحة الإدارة.',
    storageTitle: 'طرق تخزين العسل العراقي',
    storageBody:
      'في الأجواء العراقية الحارة صيفاً، يُنصح بحفظ العسل في عبوات زجاجية محكمة الإغلاق بدرجة حرارة معتدلة ومستقرة وبعيداً عن الشمس المباشرة، وتجنب استخدام الأواني المعدنية غير المخصصة للغذاء.',
    verifiedCta: 'هل أنت نحّال أو باحث عراقي؟ شارك بيانات موثقة معنا',
  },
  ku: {
    subtitle:
      'پڕۆفایلێکی زانستی دەربارەی مێژووی هەنگەوانی لە عێراق، پشکنینی تاقیگەیی و سەرچاوە ڕووەکییەکان بەپێی زانیاری پشتڕاستکراو.',
    historyTitle: 'مێژووی هەنگەوانی لە میزۆپۆتامیا و عێراق',
    historyBody:
      'شارستانییەتە دێرینەکانی میزۆپۆتامیا لە یەکەمین نەتەوەکان بوون کە هەنگوینیان ناسیوە و بەکاریان هێناوە. ئەم کەلتوورە تا ئەمڕۆ لە چیاکانی باکوور و باخەکانی نزیک دیجلە و فورات بەردەوامە.',
    qualityTitle: 'کوالێتی هەنگوین و پشکنینی تاقیگەیی',
    qualityIntro:
      'ڕەنگ و تاقیکردنەوەی ماڵەوە بەس نین بۆ سەلماندنی پاکی هەنگوین. هەڵسەنگاندنی زانستی پشت بەم پشکنینانە دەبەستێت:',
    tests: [
      { slug: 'lab-moisture', label: 'ڕێژەی شێ (ئاو)', desc: 'بۆ دڵنیابوون لە مانەوەی هەنگوین و نەترشانی.' },
      { slug: 'lab-hmf', label: 'پێوەری HMF', desc: 'بۆ زانینی ئەوەی ئایا هەنگوینەکە گەرم کراوە یان کۆن بووە.' },
      { slug: 'lab-diastase', label: 'چالاکی ئەنزیمەکان', desc: 'نیشانەی پاراستنی تایبەتمەندییە سروشتییەکانی هەنگوینە.' },
      { slug: 'lab-pollen', label: 'شیکاری گەردەی گوڵ', desc: 'یارمەتیدەرە بۆ ناسینەوەی سەرچاوەی ڕووەکی و جوگرافی.' },
    ],
    floraTitle: 'سەرچاوە ڕووەکییەکان و ناوچەکانی هەنگەوانی',
    floraNote:
      'بۆ پاراستنی وردبینی زانستی و دوورکەوتنەوە لە داتای نادروست، زانیاری ناوچەکان و جۆرەکانی هەنگوینی عێراق لە پەنێڵی بەڕێوەبەرەوە زیاد دەکرێن پاش پشتڕاستکردنەوەیان.',
    beekeepersTitle: 'چیرۆکی هەنگەوانانی عێراق',
    beekeepersNote:
      'ئەم بەشە تەرخانکراوە بۆ چاوپێکەوتن و ئەزموونی هەنگەوانانی عێراق و لە داهاتوودا لە پەنێڵی بەڕێوەبەرەوە نوێ دەکرێتەوە.',
    storageTitle: 'هەڵگرتنی دروست لە کەشوهەوای گەرمدا',
    storageBody:
      'لە وەرزی هاوینی عێراقدا، پێویستە هەنگوین لە شووشەی داخراو و شوێنێکی فێنک و تاریکدا هەڵبگیرێت.',
    verifiedCta: 'هەنگەوان یان توێژەریت؟ زانیاری پشتڕاستکراو لەگەڵمان هاوبەش بکە',
  },
  en: {
    subtitle:
      'An editorial dossier covering Mesopotamian beekeeping heritage, laboratory quality parameters, and verifiable Iraqi apiculture records.',
    historyTitle: 'Beekeeping Heritage in Mesopotamia',
    historyBody:
      'Ancient Mesopotamia holds some of the earliest recorded references to honey in human history. That stewardship endures today across Iraq’s northern mountain valleys, riverbanks, and orchard belts.',
    qualityTitle: 'Quality Assessment & Laboratory Standards',
    qualityIntro:
      'Visual color checks or home tricks cannot confirm honey purity. Scientific evaluation relies on standardized laboratory analyses (such as Codex Alimentarius guidelines):',
    tests: [
      { slug: 'lab-moisture', label: 'Moisture Content', desc: 'Evaluates shelf stability and resistance to fermentation.' },
      { slug: 'lab-hmf', label: 'HMF Level', desc: 'Indicates exposure to excessive heat or prolonged storage.' },
      { slug: 'lab-diastase', label: 'Enzyme Activity (Diastase)', desc: 'Reflects minimal heat processing and freshness.' },
      { slug: 'lab-pollen', label: 'Melissopalynology (Pollen Analysis)', desc: 'Helps verify botanical and geographical floral origin.' },
    ],
    floraTitle: 'Iraqi Nectar Sources & Beekeeping Regions',
    floraNote:
      'In strict accordance with TANEEN’s scientific integrity policy, no unverified production tonnage or regional claims are invented here. Verified regional profiles, flowering calendars, and honey varietals will be published via the Admin Dashboard as reviewed with specialists.',
    beekeepersTitle: 'Iraqi Beekeepers & Field Stories',
    beekeepersNote:
      'This editorial space is reserved for documented interviews and field notes from Iraqi beekeepers, managed and published through the Admin Dashboard.',
    storageTitle: 'Storage Guidance for Warm Climates',
    storageBody:
      'Given Iraq’s hot summers, keep honey tightly sealed in food-grade glass jars in a shaded, temperature-stable cupboard away from direct heat and humidity.',
    verifiedCta: 'Are you an Iraqi beekeeper or researcher? Share verified records',
  },
};

export interface PollinationStaticCard {
  slug: string;
  sectionKey: string;
  title: string;
  body: string;
}

export const POLLINATION_STATIC: Record<Locale, PollinationStaticCard[]> = {
  ar: [
    {
      slug: 'crops-yield',
      sectionKey: 'crops',
      title: 'النحل وإنتاج المحاصيل الزراعية',
      body: 'تعتمد نسبة كبيرة من محاصيل الفواكه والخضراوات والمكسرات والبذور الزيتية جزئياً أو كلياً على التلقيح الحشري، ما يحسن كمية الإنتاج وجودة الثمار وشكلها وتجانسها.',
    },
    {
      slug: 'biodiversity-flora',
      sectionKey: 'biodiversity',
      title: 'التنوع الحيوي والنباتات المزهرة',
      body: 'يساهم النحل البري ونحل العسل في استمرار تكاثر النباتات البرية والأشجار المزهرة، مما يوفر الغذاء والمأوى لمختلف الكائنات ضمن السلسلة البيئية.',
    },
    {
      slug: 'pollinator-threats',
      sectionKey: 'threats-pesticides',
      title: 'التهديدات التي تواجه الملقحات',
      body: 'تشمل أبرز الضغوط العالمية: فقدان الموائل الطبيعية، التوسع في الزراعة الأحادية، التغيرات المناخية وموجات الجفاف، الأمراض والطفيليات، وسوء استخدام المبيدات.',
    },
    {
      slug: 'pesticides-stewardship',
      sectionKey: 'protection',
      title: 'المبيدات ودور المزارعين والنحالين',
      body: 'يتسبب رش المبيدات الحشرية أثناء فترة تفتح الأزهار أو نهاراً في أضرار جسيمة على الملقحات. ويساعد التنسيق المسبق بين المزارعين والنحالين وتبني المكافحة المتكاملة للآفات في حماية المستعمرات.',
    },
  ],
  ku: [
    {
      slug: 'crops-yield',
      sectionKey: 'crops',
      title: 'هەنگ و بەرهەمی کشتوکاڵی',
      body: 'ڕێژەیەکی بەرچاو لە میوە و سەوزە و چەرەزاتەکان پشت بە گەردەکردنی مێرووەکان دەبەستن بۆ زیادبوونی بەرهەم و باشبوونی کوالێتی.',
    },
    {
      slug: 'biodiversity-flora',
      sectionKey: 'biodiversity',
      title: 'فرەچەشنی ژینگەیی',
      body: 'هەنگە کێوی و ماڵییەکان یارمەتی بەردەوامبوونی ڕووەک و دارە گوڵدارەکان دەدەن لە سروشتدا.',
    },
    {
      slug: 'pollinator-threats',
      sectionKey: 'threats-pesticides',
      title: 'هەڕەشەکان بۆ سەر گەردەگرەکان',
      body: 'نەمانی شوێنی ژیانی سروشتی، گۆڕانی کەشوهەوا و وشکەساڵی، نەخۆشییەکان و بەکارهێنانی نادروستی دەرمانی کشتوکاڵی لە هۆکارە سەرەکییەکانن.',
    },
    {
      slug: 'pesticides-stewardship',
      sectionKey: 'protection',
      title: 'هاوکاری جوتیار و هەنگەوانان',
      body: 'دوورکەوتنەوە لە ڕشاندنی دەرمان لە کاتی گوڵکردندا و هەماهەنگی نێوان جوتیار و هەنگەوان ژیانی هەنگەکان دەپارێزێت.',
    },
  ],
  en: [
    {
      slug: 'crops-yield',
      sectionKey: 'crops',
      title: 'Bees & Agricultural Crops',
      body: 'A substantial share of flowering fruits, vegetables, nuts, and oilseed crops benefit from or depend on animal pollination, improving both yield volume and fruit uniformity.',
    },
    {
      slug: 'biodiversity-flora',
      sectionKey: 'biodiversity',
      title: 'Biodiversity & Wild Flora',
      body: 'Wild and managed bees sustain reproduction across native wildflowers, shrubs, and orchard trees, supporting wider food webs and healthy soil ecosystems.',
    },
    {
      slug: 'pollinator-threats',
      sectionKey: 'threats-pesticides',
      title: 'Key Threats to Pollinators',
      body: 'Major pressures include habitat loss, agricultural monocultures, climate extremes and drought, parasites and pathogens, and improper pesticide exposure.',
    },
    {
      slug: 'pesticides-stewardship',
      sectionKey: 'protection',
      title: 'Farmer & Beekeeper Stewardship',
      body: 'Avoiding insecticide spraying during bloom, choosing integrated pest management, and planting diverse floral strips allow farmers and beekeepers to protect pollinators together.',
    },
  ],
};

export interface EncyclopediaMigrationDraft {
  id: string;
  slug: string;
  domain: EncyclopediaDomain;
  sectionKey: string;
  categoryId: string;
  locale: Locale;
  title: string;
  description: string;
  content: string;
  coverImage: string;
  facts: string[];
  isMyth: boolean;
  verdict: string;
  sourceIds: string[];
  sourceLabel: string;
  sourceUrl: string;
  order: number;
  status: PublishStatus;
  isPublished: boolean;
}

const BEE_WORLD_SECTION_MAP: Record<string, string> = {
  types: 'types',
  colony: 'colony',
  queen: 'castes',
  workers: 'castes',
  drones: 'castes',
  lifecycle: 'lifecycle',
  'hive-life': 'hive-life',
  nutrition: 'nutrition',
  'waggle-dance': 'waggle-dance',
  'beekeeping-basics': 'beekeeping-basics',
};

const GLOSSARY_SLUGS = ['nectar', 'cross-pollination', 'hmf', 'bee-bread', 'pheromones'];

function safeDocId(domain: EncyclopediaDomain, slug: string, locale: Locale): string {
  return `enc-${domain}-${slug}-${locale}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
}

/**
 * Maps existing verbatim static encyclopedia data into Firestore-ready entries
 * without inventing or altering any scientific facts or sources.
 */
export function buildStaticMigrationEntries(
  domain: EncyclopediaDomain,
  locale: Locale
): EncyclopediaMigrationDraft[] {
  if (domain === 'bee-world') {
    return BEE_WORLD_TOPICS.map((topic, idx) => ({
      id: safeDocId('bee-world', topic.slug, locale),
      slug: topic.slug,
      domain: 'bee-world',
      sectionKey: BEE_WORLD_SECTION_MAP[topic.slug] || 'types',
      categoryId: 'bee-world',
      locale,
      title: topic.title[locale],
      description: topic.summary[locale],
      content: topic.body[locale].join('\n\n'),
      coverImage: topic.image,
      facts: topic.facts[locale],
      isMyth: false,
      verdict: '',
      sourceIds: [],
      sourceLabel: topic.sourceLabel[locale],
      sourceUrl: topic.sourceUrl,
      order: idx + 1,
      status: 'published',
      isPublished: true,
    }));
  }

  if (domain === 'iraqi-honey') {
    const copy = IRAQI_HONEY_STATIC[locale];
    const items: EncyclopediaMigrationDraft[] = [
      {
        id: safeDocId('iraqi-honey', 'mesopotamia-heritage', locale),
        slug: 'mesopotamia-heritage',
        domain: 'iraqi-honey',
        sectionKey: 'history',
        categoryId: 'iraqi-honey',
        locale,
        title: copy.historyTitle,
        description: copy.subtitle,
        content: copy.historyBody,
        coverImage: TANEEN_IMAGES.zagrosApiary,
        facts: [],
        isMyth: false,
        verdict: '',
        sourceIds: [],
        sourceLabel: '',
        sourceUrl: '',
        order: 1,
        status: 'published',
        isPublished: true,
      },
      ...copy.tests.map((test, idx) => ({
        id: safeDocId('iraqi-honey', test.slug, locale),
        slug: test.slug,
        domain: 'iraqi-honey' as const,
        sectionKey: 'lab-tests',
        categoryId: 'iraqi-honey',
        locale,
        title: test.label,
        description: test.desc,
        content: test.desc,
        coverImage: TANEEN_IMAGES.iraqiHoneyJar,
        facts: [],
        isMyth: false,
        verdict: '',
        sourceIds: [],
        sourceLabel: '',
        sourceUrl: '',
        order: 10 + idx,
        status: 'published' as const,
        isPublished: true,
      })),
      {
        id: safeDocId('iraqi-honey', 'warm-climate-storage', locale),
        slug: 'warm-climate-storage',
        domain: 'iraqi-honey',
        sectionKey: 'storage',
        categoryId: 'iraqi-honey',
        locale,
        title: copy.storageTitle,
        description: copy.storageBody.slice(0, 180),
        content: copy.storageBody,
        coverImage: TANEEN_IMAGES.iraqiHoneyJar,
        facts: [],
        isMyth: false,
        verdict: '',
        sourceIds: [],
        sourceLabel: '',
        sourceUrl: '',
        order: 30,
        status: 'published',
        isPublished: true,
      },
    ];
    return items;
  }

  if (domain === 'pollination') {
    return POLLINATION_STATIC[locale].map((card, idx) => ({
      id: safeDocId('pollination', card.slug, locale),
      slug: card.slug,
      domain: 'pollination',
      sectionKey: card.sectionKey,
      categoryId: 'pollination',
      locale,
      title: card.title,
      description: card.body,
      content: card.body,
      coverImage: TANEEN_IMAGES.pollinationBlossom,
      facts: [],
      isMyth: false,
      verdict: '',
      sourceIds: [],
      sourceLabel: '',
      sourceUrl: '',
      order: idx + 1,
      status: 'published',
      isPublished: true,
    }));
  }

  // knowledge domain: Myth/Fact + Glossary (verbatim existing content only)
  const myths: EncyclopediaMigrationDraft[] = MYTH_FACT_ITEMS.map((item, idx) => ({
    id: safeDocId('knowledge', item.id, locale),
    slug: item.id,
    domain: 'knowledge',
    sectionKey: 'myth-fact',
    categoryId: 'knowledge',
    locale,
    title: item.question[locale],
    description: item.verdict[locale],
    content: item.explanation[locale],
    coverImage: '',
    facts: [],
    isMyth: item.isMyth,
    verdict: item.verdict[locale],
    sourceIds: [],
    sourceLabel: '',
    sourceUrl: '',
    order: idx + 1,
    status: 'published',
    isPublished: true,
  }));

  const glossary: EncyclopediaMigrationDraft[] = GLOSSARY_ITEMS.map((g, idx) => ({
    id: safeDocId('knowledge', `glossary-${GLOSSARY_SLUGS[idx] || idx + 1}`, locale),
    slug: `glossary-${GLOSSARY_SLUGS[idx] || idx + 1}`,
    domain: 'knowledge',
    sectionKey: 'glossary',
    categoryId: 'knowledge',
    locale,
    title: g.term[locale],
    description: g.definition[locale],
    content: g.definition[locale],
    coverImage: '',
    facts: [],
    isMyth: false,
    verdict: '',
    sourceIds: [],
    sourceLabel: '',
    sourceUrl: '',
    order: 20 + idx,
    status: 'published',
    isPublished: true,
  }));

  return [...myths, ...glossary];
}
