import { TANEEN_IMAGES } from './assets';
import type { Locale } from '../types';

export interface EncyclopediaTopic {
  slug: string;
  image: string;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  body: Record<Locale, string[]>;
  facts: Record<Locale, string[]>;
  sourceLabel: Record<Locale, string>;
  sourceUrl: string;
}

export interface ProductStaticEntry {
  slug: 'honey' | 'royal-jelly' | 'bee-pollen' | 'propolis' | 'bee-venom';
  image: string;
  name: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  summary: Record<Locale, string>;
  sections: { heading: Record<Locale, string>; body: Record<Locale, string> }[];
  safetyNote: Record<Locale, string>;
}

export interface MythFactItem {
  id: string;
  question: Record<Locale, string>;
  verdict: Record<Locale, string>;
  explanation: Record<Locale, string>;
  isMyth: boolean;
}

export interface GlossaryItem {
  term: Record<Locale, string>;
  definition: Record<Locale, string>;
}

export const BEE_WORLD_TOPICS: EncyclopediaTopic[] = [
  {
    slug: 'types',
    image: TANEEN_IMAGES.heroBee,
    title: {
      ar: 'أنواع النحل',
      ku: 'جۆرەکانی هەنگ',
      en: 'Types of Bees',
    },
    summary: {
      ar: 'أكثر من 20,000 نوع معروف من النحل عالمياً، ومعظمها نحل بري انفرادي لا ينتج العسل.',
      ku: 'زیاتر لە ٢٠،٠٠٠ جۆر هەنگ لە جیهاندا هەن، و زۆربەیان هەنگی کێوی تەنیاژین کە هەنگوین بەرهەم ناهێنن.',
      en: 'More than 20,000 bee species exist worldwide; most are solitary wild bees that do not produce honey.',
    },
    body: {
      ar: [
        'ينتمي النحل إلى فوق فصيلة النحليات (Apoidea). ورغم شهرة نحل العسل الغربي (Apis mellifera) عالمياً وفي العراق، فإنه يمثل جزءاً صغيراً فقط من تنوع النحل.',
        'تعيش غالبية أنواع النحل بشكل انفرادي داخل التربة أو سيقان النباتات الجافة، وتؤدي دوراً أساسياً في تلقيح النباتات البرية والمحاصيل الزراعية.',
      ],
      ku: [
        'هەنگ سەر بە کۆمەڵەی (Apoidea)یە. هەرچەندە هەنگی هەنگوینی ڕۆژئاوایی (Apis mellifera) بەناوبانگترین جۆرە، بەڵام تەنیا بەشێکی بچووکە لە فرەچەشنی هەنگ.',
        'زۆربەی جۆرەکانی هەنگ بە تەنیا لەناو خاک یان لقی ڕووەکە وشکەکاندا دەژین و ڕۆڵی گرنگیان لە گەردەکردنی سروشتدا هەیە.',
      ],
      en: [
        'Bees belong to the superfamily Apoidea. Although the western honeybee (Apis mellifera) is the most widely managed species, it represents a tiny fraction of global bee diversity.',
        'The vast majority of species—including mason, leafcutter, and carpenter bees—nest solitarily in soil or hollow stems and act as irreplaceable wild pollinators.',
      ],
    },
    facts: {
      ar: [
        'أقل من 10% من أنواع النحل المعروفة تعيش في مستعمرات اجتماعية منظمة.',
        'النوع Apis mellifera هو النوع الرئيسي المستخدم في تربية النحل وإنتاج العسل في منطقة الشرق الأوسط.',
      ],
      ku: [
        'کەمتر لە ١٠٪ی جۆرەکانی هەنگ لە کۆمەڵگای ڕێکخراو و شانەدا دەژین.',
        'جۆری Apis mellifera جۆری سەرەکییە لە هەنگەوانی و بەرهەمهێنانی هەنگویندا.',
      ],
      en: [
        'Fewer than 10% of known bee species live in social colonies.',
        'Apis mellifera is the primary honey-producing species kept by beekeepers across the Middle East.',
      ],
    },
    sourceLabel: {
      ar: 'منظمة الأغذية والزراعة للأمم المتحدة (FAO) – الملقحات',
      ku: 'ڕێکخراوی خۆراک و کشتوکاڵی نەتەوە یەکگرتووەکان (FAO)',
      en: 'FAO – Why Bees Matter',
    },
    sourceUrl: 'https://www.fao.org/pollination/en/',
  },
  {
    slug: 'colony',
    image: TANEEN_IMAGES.honeycombMacro,
    title: {
      ar: 'مملكة النحل وتنظيم الخلية',
      ku: 'پاشایەتی هەنگ و ڕێکخستنی شانە',
      en: 'The Bee Colony',
    },
    summary: {
      ar: 'مستعمرة اجتماعية متكاملة تتعاون فيها الملكة والعاملات والذكور ككائن فائق واحد.',
      ku: 'کۆمەڵگایەکی کۆمەڵایەتی تێکەڵاو کە شاژن و کرێکار و نێرەکان پێکەوە کار دەکەن.',
      en: 'A highly coordinated social colony functioning together as a biological superorganism.',
    },
    body: {
      ar: [
        'تضم مستعمرة نحل العسل السليمة في ذروة الموسم عشرات الآلاف من الأفراد المنظمين ضمن ثلاث فئات رئيسية: ملكة واحدة، وآلاف العاملات، ومئات الذكور.',
        'يحافظ النحل على درجة حرارة عش الحضنة ضمن نطاق شبه ثابت يقارب 34–35 درجة مئوية عبر التهوية بالأجنحة أو التكتل الحراري.',
      ],
      ku: [
        'شانەیەکی بەهێز لە وەرزی گەرمادا دەیان هەزار هەنگی تێدایە کە پێکهاتوون لە یەک شاژن، هەزاران کرێکار و سەدان نێرە.',
        'هەنگەکان پلەی گەرمی ناو هێلانەی کرمۆکەکان لە نزیکەی ٣٤–٣٥ پلەی سەدی دەپارێزن.',
      ],
      en: [
        'A thriving honeybee colony at peak season houses tens of thousands of individuals divided into three castes: one queen, thousands of female workers, and seasonally hundreds of drones.',
        'Workers actively thermoregulate the brood nest around 34–35°C by fanning air for cooling or clustering tightly to retain warmth.',
      ],
    },
    facts: {
      ar: [
        'تُبنى الأقراص الشمعية بخلايا سداسية تحقق أقصى مساحة تخزين بأقل قدر من شمع النحل.',
        'تنقسم مهام العاملات مع تقدمهن في العمر من التنظيف والتغذية إلى البناء والحراسة ثم السروح.',
      ],
      ku: [
        'شانە مۆمییەکان بە شێوەی شەشلایی دروست دەکرێن بۆ بەکارهێنانی کەمترین مۆم و زۆرترین شوێن.',
        'ئەرکی هەنگە کرێکارەکان بەپێی تەمەنیان دەگۆڕێت.',
      ],
      en: [
        'Hexagonal wax cells maximize storage volume while minimizing beeswax expenditure.',
        'Workers transition through age-based tasks from nursing brood to guarding and foraging.',
      ],
    },
    sourceLabel: {
      ar: 'موسوعة بريتانيكا – مجتمع نحل العسل',
      ku: 'ئینسایکلۆپیدیای بریتانیکا – کۆمەڵگای هەنگ',
      en: 'Encyclopaedia Britannica – Honeybee Colony',
    },
    sourceUrl: 'https://www.britannica.com/animal/honeybee',
  },
  {
    slug: 'queen',
    image: TANEEN_IMAGES.honeycombMacro,
    title: {
      ar: 'ملكة النحل',
      ku: 'شاژنی هەنگ',
      en: 'The Queen Bee',
    },
    summary: {
      ar: 'الأنثى الخصبة الوحيدة في المستعمرة، المسؤولة عن وضع البيض وإفراز الفيرمونات المنظمة.',
      ku: 'تەنیا مێینەی زاووزێکارە لە شانەدا و بەرپرسیارە لە هێلکەکردن و ڕێکخستنی بۆنی کۆمەڵگا.',
      en: 'The colony’s sole fertile female, driving population renewal and pheromone cohesion.',
    },
    body: {
      ar: [
        'تتميز الملكة ببطنها الطويل، وتتغذى طوال حياتها اليرقية والبالغة على غذاء الملكات. وهي تتلقح في رحلات جوية خارج الخلية مع عدة ذكور في بداية حياتها.',
        'تفرز الملكة فيرمونات خاصة تحفّز استقرار المستعمرة وتمنع العاملات عادةً من وضع البيض.',
      ],
      ku: [
        'شاژن بە جەستە درێژەکەی جیادەکرێتەوە و بە درێژایی تەمەنی بە خۆراکی شاژنەکان دەژی. هەروەها فێرمۆنی تایبەت دەردەدات بۆ یەکپارچەیی شانە.',
      ],
      en: [
        'Distinguished by her elongated abdomen, a queen is fed royal jelly exclusively throughout larval development. She mates on brief flights early in life and stores sperm in a specialized organ called the spermatheca.',
        'Queen mandibular pheromones coordinate worker behavior and suppress worker ovary development.',
      ],
    },
    facts: {
      ar: [
        'يمكن أن تعيش الملكة عدة سنوات، وهو عمر يفوق عمر العاملات الصيفيات بكثير.',
        'تتحكم الملكة في إخصاب البيض؛ فالمخصب ينتج إناثاً وغير المخصب ينتج ذكوراً.',
      ],
      ku: [
        'شاژن دەتوانێت چەند ساڵێک بژی، زۆر زیاتر لە هەنگی کرێکار.',
        'هێلکەی پیتێنراو دەبێتە مێینە و نەپیتێنراو دەبێتە نێرە.',
      ],
      en: [
        'Queens commonly live several years—far longer than summer worker bees.',
        'Fertilized eggs develop into females (workers or queens); unfertilized eggs develop into drones.',
      ],
    },
    sourceLabel: {
      ar: 'إرشادات تربية النحل – جامعة بنسلفانيا',
      ku: 'ڕێنمایی هەنگەوانی – زانکۆی پێنسلڤانیا',
      en: 'Penn State Extension – Honey Bee Biology',
    },
    sourceUrl: 'https://extension.psu.edu/honey-bee-biology',
  },
  {
    slug: 'workers',
    image: TANEEN_IMAGES.pollinationBlossom,
    title: {
      ar: 'النحلات العاملات',
      ku: 'هەنگە کرێکارەکان',
      en: 'Worker Bees',
    },
    summary: {
      ar: 'إناث غير ملقحات ينجزن جميع مهام البناء والتغذية والحراسة وجمع الرحيق وحبوب اللقاح.',
      ku: 'مێینەی نازاووزێکارن کە هەموو کارەکانی پاککردنەوە، بیناسازی، پاراستن و کۆکردنەوەی خۆراک دەکەن.',
      en: 'Non-reproductive females performing every task from comb building and nursing to foraging.',
    },
    body: {
      ar: [
        'تمثل العاملات الغالبية الساحقة من سكان الخلية. يبدأن حياتهن داخل الخلية بتنظيف العيون السداسية وإطعام اليرقات وإفراز الشمع.',
        'في الأسابيع الأخيرة من عمرهن، ينتقلن إلى الخارج لجمع الرحيق وحبوب اللقاح والماء والعكبر.',
      ],
      ku: [
        'کرێکارەکان زۆرینەی ڕەهای شانەکە پێکدەهێنن. سەرەتا لەناو شانەدا کار دەکەن و پاشان بۆ کۆکردنەوەی شیلە و گەردە و ئاو دەچنە دەرەوە.',
      ],
      en: [
        'Workers constitute nearly the entire colony population. Young adults clean cells, feed brood, produce wax, and ripen nectar into honey.',
        'Older workers transition into foraging outdoors for nectar, pollen, water, and tree resin (propolis).',
      ],
    },
    facts: {
      ar: [
        'يمتلك النحل سلالاً شعرية على الأرجل الخلفية لتجميع ونقل حبوب اللقاح إلى الخلية.',
        'تفرز غدد الشمع أسفل بطن العاملة رقائق شمعية رقيقة تُستخدم في بناء الأقراص.',
      ],
      ku: [
        'قاچەکانی دواوەی هەنگ سەبەتەی تایبەتیان هەیە بۆ گواستنەوەی گەردە.',
      ],
      en: [
        'Corbiculae (pollen baskets) on the hind legs pack pollen grains securely for the return flight.',
        'Wax glands on the underside of the abdomen secrete tiny translucent scales used to build comb.',
      ],
    },
    sourceLabel: {
      ar: 'مختبر أبحاث النحل – وزارة الزراعة الأمريكية (USDA)',
      ku: 'تاقیگەی توێژینەوەی هەنگ – USDA',
      en: 'USDA ARS – Honey Bee Research',
    },
    sourceUrl: 'https://www.ars.usda.gov/oc/br/honeybee/',
  },
  {
    slug: 'drones',
    image: TANEEN_IMAGES.zagrosApiary,
    title: {
      ar: 'ذكور النحل',
      ku: 'هەنگە نێرەکان',
      en: 'Drone Bees',
    },
    summary: {
      ar: 'دورها البيولوجي الرئيسي هو تلقيح الملكات العذارى خارج الخلية خلال مواسم الوفرة.',
      ku: 'ئەرکی سەرەکییان پیتاندنی شاژنە گەنجەکانە لە دەرەوەی شانەدا.',
      en: 'Male bees produced seasonally whose biological role is mating with virgin queens.',
    },
    body: {
      ar: [
        'تتميز الذكور بعيون مركبة كبيرة تساعدها على رصد الملكات أثناء الطيران، وهي لا تمتلك آلة لسع أو سلالاً لجمع حبوب اللقاح.',
        'في مواسم شحّ الرحيق أو قدوم البرد، تطرد العاملات الذكور خارج الخلية لتوفير مخزون الغذاء الشتوي.',
      ],
      ku: [
        'نێرەکان چاوی گەورەیان هەیە بۆ بینینی شاژن لە ئاسماندا و چزوویان نییە. لە وەرزی سەرمادا بۆ پاراستنی خۆراک لە شانە دەردەکرێن.',
      ],
      en: [
        'Drones have oversized compound eyes specialized for spotting queens in flight. They lack stingers and pollen-collecting structures.',
        'When forage declines before winter, workers typically expel drones to conserve honey reserves for colony survival.',
      ],
    },
    facts: {
      ar: [
        'تنشأ الذكور من بيض غير مخصب، لذا تحمل نصف عدد الكروموسومات (نظام تحديد الجنس فرداني–ضعفاني).',
      ],
      ku: [
        'نێرەکان لە هێلکەی نەپیتێنراوەوە دێنە بوون.',
      ],
      en: [
        'Because drones develop from unfertilized eggs, they carry only one set of chromosomes (haplodiploidy).',
      ],
    },
    sourceLabel: {
      ar: 'جامعة بنسلفانيا – فئات مستعمرة النحل',
      ku: 'زانکۆی پێنسلڤانیا – بەشەکانی شانە',
      en: 'Penn State Extension – Castes of the Honey Bee',
    },
    sourceUrl: 'https://extension.psu.edu/honey-bee-biology',
  },
  {
    slug: 'lifecycle',
    image: TANEEN_IMAGES.honeycombMacro,
    title: {
      ar: 'دورة حياة النحلة',
      ku: 'سوڕی ژیانی هەنگ',
      en: 'Honeybee Life Cycle',
    },
    summary: {
      ar: 'أربع مراحل تحول كامل: بيضة ← يرقة ← عذراء (شرنقة) ← نحلة بالغة.',
      ku: 'چوار قۆناغی تەواو: هێلکە ← کرمۆکە ← پیوپا (کۆزە) ← هەنگی پێگەیشتوو.',
      en: 'Four complete metamorphosis stages: egg, larva, pupa, and emerged adult bee.',
    },
    body: {
      ar: [
        'يمر نحل العسل بتحول كامل داخل العيون السداسية. تستغرق الملكة قرابة 16 يوماً حتى الخروج، والعاملة نحو 21 يوماً، والذكر قرابة 24 يوماً.',
        'خلال مرحلة اليرقة تتغذى النحلات الصغيرة بشكل مكثف على غذاء يغلب عليه البروتين والمياه، ثم تُغلق العين السداسية بغطاء شمعي لتبدأ مرحلة العذراء.',
      ],
      ku: [
        'هەنگ بە چوار قۆناغدا تێدەپەڕێت. شاژن بە نزیکەی ١٦ ڕۆژ، کرێکار بە ٢١ ڕۆژ و نێرە بە ٢٤ ڕۆژ دەپشکون و دێنە دەرەوە.',
      ],
      en: [
        'All castes undergo complete metamorphosis inside wax cells. Development from egg to adult takes roughly 16 days for a queen, 21 days for a worker, and 24 days for a drone.',
        'Once larvae finish rapid feeding, workers seal the cell with wax so pupation and adult transformation can proceed undisturbed.',
      ],
    },
    facts: {
      ar: [
        'متوسط مدة التطور: الملكة 16 يوماً · العاملة 21 يوماً · الذكر 24 يوماً.',
      ],
      ku: [
        'ماوەی گەشەکردن: شاژن ١٦ ڕۆژ · کرێکار ٢١ ڕۆژ · نێرە ٢٤ ڕۆژ.',
      ],
      en: [
        'Average developmental timeline: Queen ~16 days · Worker ~21 days · Drone ~24 days.',
      ],
    },
    sourceLabel: {
      ar: 'موسوعة بريتانيكا – التطور الحيوي للنحل',
      ku: 'بریتانیکا – سوڕی ژیانی هەنگ',
      en: 'Encyclopaedia Britannica – Honeybee Development',
    },
    sourceUrl: 'https://www.britannica.com/animal/honeybee',
  },
  {
    slug: 'hive-life',
    image: TANEEN_IMAGES.zagrosApiary,
    title: {
      ar: 'حياة الخلية',
      ku: 'ژیانی ناو شانە',
      en: 'Life Inside the Hive',
    },
    summary: {
      ar: 'توازن دقيق بين تخزين العسل وحبوب اللقاح ورعاية الحضنة والحفاظ على نظافة العش.',
      ku: 'هاوسەنگییەکی ورد لە نێوان هەڵگرتنی خۆراک و بەخێوکردنی کرمۆکەکان و پاکوخاوێنی.',
      en: 'Balanced spatial architecture separating brood care, pollen storage, and capped honey.',
    },
    body: {
      ar: [
        'ترتب العاملات القرص الشمعي بشكل هندسي وظيفي: تُوضع الحضنة في المركز الدافئ، يحيط بها طوق من خبز النحل (حبوب اللقاح المخمرة)، وتُخزن إمدادات العسل المختومة في الأعلى والجوانب.',
      ],
      ku: [
        'هەنگەکان شانەکە بە ڕێکی دابەش دەکەن: کرمۆکەکان لە ناوەڕاستی گەرمدا، گەردە لە دەوریان و هەنگوین لە بەشی سەرەوە هەڵدەگیرێت.',
      ],
      en: [
        'Honeybees organize combs into concentric zones: brood stays in the warm central core, fermented pollen (bee bread) forms a surrounding nutritional ring, and capped honey sits above and around the edges.',
      ],
    },
    facts: {
      ar: [
        'تستخدم العاملات العكبر لإغلاق الشقوق وتضييق المداخل وحماية الخلية من الرطوبة والآفات.',
      ],
      ku: [
        'کرێکارەکان بە پرۆپۆلیس درز و کەلێنەکانی شانە دادەپۆشن.',
      ],
      en: [
        'Propolis resin seals cracks and drafts to help stabilize hive hygiene and microclimate.',
      ],
    },
    sourceLabel: {
      ar: 'منظمة الأغذية والزراعة (FAO) – بيولوجيا الخلية',
      ku: 'FAO – زیندەزانی شانەی هەنگ',
      en: 'FAO – Beekeeping Manuals',
    },
    sourceUrl: 'https://www.fao.org/publications/en/',
  },
  {
    slug: 'nutrition',
    image: TANEEN_IMAGES.beeProductsFlatlay,
    title: {
      ar: 'غذاء النحل',
      ku: 'خۆراکی هەنگ',
      en: 'Honeybee Nutrition',
    },
    summary: {
      ar: 'يعتمد النحل على الرحيق للطاقة وحبوب اللقاح للبروتينات والدهون والفيتامينات والماء للتبريد.',
      ku: 'هەنگ پشت دەبەستێت بە شیلە بۆ وزە، گەردە بۆ پڕۆتین و ئاو بۆ فێنککردنەوەی شانە.',
      en: 'Nectar supplies carbohydrates, pollen delivers protein and micronutrients, and water enables cooling.',
    },
    body: {
      ar: [
        'يمثل الرحيق مصدر الكربوهيدرات الأساسي الذي يحوّله النحل إلى عسل مخزن. أما حبوب اللقاح فتؤمن الأحماض الأمينية والدهون اللازمة لنمو اليرقات وتطور غدد العاملات.',
        'يُعد الماء عنصراً حيوياً لتبريد الخلية صيفاً وتخفيف العسل عند إطعام الحضنة.',
      ],
      ku: [
        'شیلە سەرچاوەی سەرەکی وزەیە و گەردە پڕۆتین و ترشە ئەمینییەکان دابین دەکات بۆ گەشەی کرمۆکەکان.',
      ],
      en: [
        'Floral nectar provides carbohydrates for flight and honey reserves, while pollen supplies essential amino acids, lipids, sterols, and minerals required for larval growth.',
        'Water is gathered continuously in hot climates like Iraq’s summers to cool brood combs through evaporation.',
      ],
    },
    facts: {
      ar: [
        'تنوع المراعي الزهرية يمنح النحل تغذية أكثر توازناً مقارنةً بالمحصول الزراعي الواحد.',
      ],
      ku: [
        'فرەیی گوڵ و ڕووەکەکان خۆراکی هاوسەنگتر بۆ هەنگ دابین دەکات.',
      ],
      en: [
        'Pollen from diverse flowering species supports stronger colony nutrition than single-crop monocultures.',
      ],
    },
    sourceLabel: {
      ar: 'مختبر أبحاث النحل – USDA',
      ku: 'تاقیگەی USDA',
      en: 'USDA – Honey Bee Nutrition',
    },
    sourceUrl: 'https://www.ars.usda.gov/oc/br/honeybee/',
  },
  {
    slug: 'waggle-dance',
    image: TANEEN_IMAGES.heroBee,
    title: {
      ar: 'لغة التواصل والرقص عند النحل',
      ku: 'زمانی پەیوەندی و سەمای هەنگ',
      en: 'The Waggle Dance',
    },
    summary: {
      ar: 'نظام تواصل رمزي دقيق يخبر فيه النحل رفيقاته باتجاه ومسافة مصدر الرحيق مقارنةً بزاوية الشمس.',
      ku: 'سیستەمێکی پەیوەندییە کە شوێن و دووری و ئاراستەی سەرچاوەی شیلە دیاری دەکات.',
      en: 'A symbolic communication system encoding direction and distance to floral patches relative to the sun.',
    },
    body: {
      ar: [
        'اكتشف العالم كارل فون فريش أن النحلات السارحات يؤدين حركة تُعرف بـ «الرقص الاهتزازي» (Waggle Dance) على القرص الرأسي داخل الخلية المظلمة.',
        'تشير زاوية الرقص مقارنةً بالاتجاه الرأسي إلى الزاوية نسبةً للشمس، بينما تعبّر مدة الاهتزاز عن المسافة التقريبية لمصدر الغذاء.',
      ],
      ku: [
        'زانا کارڵ فۆن فریش سەلماندی کە هەنگەکان بە سەمای تایبەت لەسەر شانە ئاراستە و دووری گوڵەکان بە یەکتر ڕادەگەیەنن.',
      ],
      en: [
        'Nobel laureate Karl von Frisch decoded the honeybee waggle dance. On the dark vertical comb, the angle of the straight waggle run relative to straight up mirrors the direction to the flowers relative to the sun.',
        'The duration of each waggle run communicates approximate foraging distance.',
      ],
    },
    facts: {
      ar: [
        'منح العالم كارل فون فريش جائزة نوبل في عام 1973 عن أبحاثه في سلوك النحل ولغة تواصله.',
      ],
      ku: [
        'کارڵ فۆن فریش لە ساڵی ١٩٧٣ خەڵاتی نۆبڵی وەرگرت لەسەر لێکۆڵینەوەی زمانی سەمای هەنگ.',
      ],
      en: [
        'Karl von Frisch received the 1973 Nobel Prize in Physiology or Medicine in part for decoding bee dance language.',
      ],
    },
    sourceLabel: {
      ar: 'أرشيف جائزة نوبل – كارل فون فريش (1973)',
      ku: 'ئەرشیفی خەڵاتی نۆبڵ – ١٩٧٣',
      en: 'Nobel Prize Archive – Karl von Frisch (1973)',
    },
    sourceUrl: 'https://www.nobelprize.org/prizes/medicine/1973/frisch/facts/',
  },
  {
    slug: 'beekeeping-basics',
    image: TANEEN_IMAGES.zagrosApiary,
    title: {
      ar: 'أساسيات تربية النحل',
      ku: 'بنەماکانی هەنگەوانی',
      en: 'Basics of Beekeeping',
    },
    summary: {
      ar: 'مبادئ اختيار موقع المنحل وتوفير الظل والمياه النظيفة وإدارة الخلايا وفق المواسم.',
      ku: 'بنەماکانی هەڵبژاردنی شوێنی مێشەوان، سێبەر، ئاوی پاک و بەڕێوەبردنی وەرزی شانەکان.',
      en: 'Core principles for apiary siting, shade, clean water access, and seasonal hive management.',
    },
    body: {
      ar: [
        'تبدأ تربية النحل الناجحة باختيار موقع بعيد عن الضوضاء والتيارات الهوائية القوية والمبيدات الزراعية، مع قربه من مراعي زهرية متنوعة ومصدر مياه نظيف.',
        'يستلزم المناخ العراقي عناية خاصة بالتظليل والتهوية خلال أشهر الصيف الحارة، وتوفير الحماية والتغذية المتوازنة عند شحّ الرحيق.',
      ],
      ku: [
        'هەنگەوانی سەرکەوتوو پێویستی بە شوێنێکی دوور لە ژاوەژاو و ڕشاندنی دەرمانی کشتوکاڵی، بوونی سێبەر لە هاویندا و سەرچاوەی ئاوی پاکە.',
      ],
      en: [
        'Sound beekeeping begins with thoughtful site selection: abundant nearby forage, clean water, protection from harsh wind, and minimal pesticide exposure.',
        'In Iraq’s warm climate, summer shading, proper ventilation, and careful monitoring of seasonal nectar dearths are essential practices.',
      ],
    },
    facts: {
      ar: [
        'الفحص الدوري الهادئ يتيح للنحال رصد صحة الملكة وتطور الحضنة ومخزون الغذاء.',
      ],
      ku: [
        'پشکنینی ڕێکوپێک و هێمن یارمەتیدەرە بۆ زانینی تەندروستی شاژن و کۆمەڵگا.',
      ],
      en: [
        'Calm seasonal inspections allow beekeepers to assess queen laying patterns, food stores, and pest indicators.',
      ],
    },
    sourceLabel: {
      ar: 'منظمة الأغذية والزراعة (FAO) – أدلة الممارسات الجيدة للنحالين',
      ku: 'FAO – ڕێبەری باشترین کارەکانی هەنگەوانی',
      en: 'FAO – Good Beekeeping Practices',
    },
    sourceUrl: 'https://www.fao.org/publications/en/',
  },
];

export const BEE_PRODUCTS_DATA: ProductStaticEntry[] = [
  {
    slug: 'honey',
    image: TANEEN_IMAGES.iraqiHoneyJar,
    name: {
      ar: 'العسل – Honey',
      ku: 'هەنگوین – Honey',
      en: 'Honey',
    },
    subtitle: {
      ar: 'غذاء طبيعي ينتجه النحل من رحيق الأزهار أو الندوة العسلية',
      ku: 'خۆراکێکی سروشتی لە شیلەی گوڵ یان شەبنمی ڕووەکییەوە بەرهەم دەهێنرێت',
      en: 'Natural sweet substance produced from floral nectar or honeydew',
    },
    summary: {
      ar: 'تجمع العاملات الرحيق وتضيف إليه إنزيمات هاضمة وتُبخر الرطوبة الزائدة حتى يصل إلى نسبة رطوبة منخفضة تحفظه داخل العيون المختومة.',
      ku: 'هەنگە کرێکارەکان شیلە کۆدەکەنەوە، ئەنزیمی بۆ زیاد دەکەن و ڕێژەی ئاوەکەی کەم دەکەنەوە تا لە شانەدا هەڵبگیرێت.',
      en: 'Workers gather nectar, transform sugars enzymatically, and fan away water until moisture drops low enough for sealed honeycomb storage.',
    },
    sections: [
      {
        heading: { ar: 'المكونات والخصائص', ku: 'پێکهاتە و تایبەتمەندییەکان', en: 'Composition & Properties' },
        body: {
          ar: 'يتكوّن العسل أساساً من السكريات الطبيعية (الفركتوز والغلوكوز بنحو 80%)، والماء (غالباً أقل من 18–20%)، إلى جانب نسب ضئيلة من الإنزيمات والأحماض العضوية والمعادن والمركبات النباتية.',
          ku: 'هەنگوین بە شێوەیەکی سەرەکی لە شەکرە سروشتییەکان (نزیکەی ٨٠٪)، ئاو و بڕێکی کەم لە ئەنزیم و کانزا پێکدێت.',
          en: 'Honey consists primarily of natural sugars (fructose and glucose, roughly 80%) and water (typically under 18–20%), alongside trace enzymes, organic acids, minerals, and plant-derived compounds.',
        },
      },
      {
        heading: { ar: 'أنواع العسل وجودته', ku: 'جۆر و کوالێتی هەنگوین', en: 'Varieties & Quality' },
        body: {
          ar: 'يتغير لون العسل وطعمه وقابليته للتبلور تبعاً للمصدر النباتي والمناخ وموسم القطف. ولا يحدد اللون وحده جودة العسل؛ بل تُقيّم الجودة مخبرياً بفحوص الرطوبة والـ HMF والإنزيمات وحبوب اللقاح.',
          ku: 'ڕەنگ و تامی هەنگوین بەپێی جۆری گوڵ و ناوچە دەگۆڕێت و ڕەنگ بە تەنیا کوالێتی دیاری ناکات.',
          en: 'Color, aroma, and crystallization vary naturally by floral origin and season. Color alone does not determine quality; laboratory testing examines moisture, HMF, enzyme activity, and pollen profiles.',
        },
      },
      {
        heading: { ar: 'التخزين السليم', ku: 'هەڵگرتنی دروست', en: 'Proper Storage' },
        body: {
          ar: 'يُحفظ العسل في عبوات زجاجية أو آمنة غذائياً ومحكمة الإغلاق في مكان جاف ومظلم وبدرجة حرارة الغرفة، بعيداً عن الرطوبة والحرارة المباشرة.',
          ku: 'لە شووشەی داخراو و شوێنێکی وشک و فێنک و دوور لە تیشکی ڕاستەوخۆی خۆر هەڵدەگیرێت.',
          en: 'Store honey tightly sealed in glass or food-grade containers in a cool, dry place away from direct sunlight and ambient moisture.',
        },
      },
    ],
    safetyNote: {
      ar: 'ملاحظة سلامة غذائية: لا يُعطى العسل للأطفال دون عمر 12 شهراً بسبب خطر التسمم السجقي لدى الرضع (Infant Botulism).',
      ku: 'تێبینی سەلامەتی: هەنگوین نادرێت بە منداڵانی خوار تەمەنی ١٢ مانگ.',
      en: 'Food safety note: Never give honey to infants under 12 months of age due to the risk of infant botulism.',
    },
  },
  {
    slug: 'royal-jelly',
    image: TANEEN_IMAGES.beeProductsFlatlay,
    name: {
      ar: 'غذاء الملكات – Royal Jelly',
      ku: 'خۆراکی شاژنەکان – Royal Jelly',
      en: 'Royal Jelly',
    },
    subtitle: {
      ar: 'إفراز غدي غني يغذي اليرقات الصغيرة والملكة طوال حياتها',
      ku: 'دەردراوێکی تایبەتی هەنگە کرێکارەکانە بۆ خۆراکپێدانی کرمۆکە و شاژن',
      en: 'Glandular secretion nourishing young larvae and the queen bee',
    },
    summary: {
      ar: 'تفرزه الغدد تحت البلعومية والفكية لدى العاملات الحاضنات (غالباً بعمر 5–15 يوماً) بلون أبيض مائل للكريمي وطعم لاذع قليلاً.',
      ku: 'لەلایەن ڕژێنەکانی هەنگە کرێکارە گەنجەکانەوە بەرهەم دەهێنرێت و ڕەنگێکی سپی کرێمی هەیە.',
      en: 'Secreted by hypopharyngeal and mandibular glands of young nurse workers, royal jelly is pale cream and slightly acidic.',
    },
    sections: [
      {
        heading: { ar: 'دوره داخل الخلية', ku: 'ڕۆڵی لە ناو شانەدا', en: 'Role in the Colony' },
        body: {
          ar: 'تتغذى جميع اليرقات عليه خلال الأيام الثلاثة الأولى فقط، ثم يُقتصر تقديمه بكميات كبيرة على اليرقات المخصصة لتصبح ملكات طوال فترة نموها.',
          ku: 'هەموو کرمۆکەکان لە سێ ڕۆژی سەرەتادا دەیخۆن، بەڵام شاژن بە درێژایی تەمەنی پشتی پێدەبەستێت.',
          en: 'Every larva receives royal jelly during its first three days, whereas queen-destined larvae consume it continuously throughout development.',
        },
      },
      {
        heading: { ar: 'تركيبه الكيميائي', ku: 'پێکهاتە کیمیاییەکەی', en: 'Scientific Composition' },
        body: {
          ar: 'يتكون أساساً من الماء (نحو 60–70%)، والبروتينات، والسكريات، والدهون الفريدة (ومنها حمض 10-HDA)، وفيتامينات مجموعة B وعناصر معدنية.',
          ku: 'نزیکەی ٦٠–٧٠٪ی ئاوە، لەگەڵ پڕۆتین، شەکر و چەورییە تایبەتەکان وەک ترشی 10-HDA.',
          en: 'Typically 60–70% water, accompanied by proteins, sugars, distinctive lipids (including 10-HDA), B vitamins, and trace minerals.',
        },
      },
    ],
    safetyNote: {
      ar: 'ملاحظة علمية: قد يسبب تفاعلات تحسسية لدى المصابين بحساسية تجاه منتجات النحل أو الربو. الأدلة السريرية حول كثير من الادعاءات التسويقية لا تزال محدودة.',
      ku: 'تێبینی زانستی: لەوانەیە هەستیاری دروست بکات لای هەندێک کەس. بەڵگەی کلینیکی بۆ بانگەشە پزیشکییەکان سنووردارە.',
      en: 'Scientific note: May trigger allergic reactions in sensitive individuals. Clinical evidence supporting many commercial health claims remains limited.',
    },
  },
  {
    slug: 'bee-pollen',
    image: TANEEN_IMAGES.beeProductsFlatlay,
    name: {
      ar: 'حبوب اللقاح – Bee Pollen',
      ku: 'گەردەی هەنگ – Bee Pollen',
      en: 'Bee Pollen',
    },
    subtitle: {
      ar: 'المصدر البروتيني الأساسي لنمو مستعمرة النحل',
      ku: 'سەرچاوەی سەرەکی پڕۆتین بۆ گەشەی کۆمەڵگای هەنگ',
      en: 'Primary dietary protein and lipid source for honeybee colonies',
    },
    summary: {
      ar: 'تجمع النحلات حبيبات اللقاح من متوك الأزهار وتمزجها بقليل من الرحيق وإفرازات لعابية لتشكل كريات صغيرة تُنقل في سلال الأرجل الخلفية.',
      ku: 'هەنگەکان گەردە لە گوڵەکان کۆدەکەنەوە و لە سەبەتەی قاچەکانیاندا دەیهێننەوە بۆ شانە.',
      en: 'Foragers pack floral pollen grains with tiny drops of nectar and secretions into pellets carried home on their hind legs.',
    },
    sections: [
      {
        heading: { ar: 'أهميتها في تغذية النحل', ku: 'گرنگی لە خۆراکی هەنگدا', en: 'Nutritional Role for Bees' },
        body: {
          ar: 'تمثل حبوب اللقاح (وبعد تخميرها كخبز نحل) مصدراً رئيسياً للبروتينات والأحماض الأمينية والدهون اللازمة لإنتاج غذاء الملكات ونمو اليرقات.',
          ku: 'بۆ دروستکردنی خۆراکی کرمۆکەکان و پێدانی وزە و پڕۆتین بە هەنگە گەنجەکان پێویستە.',
          en: 'Stored and fermented as bee bread, pollen provides the protein, amino acids, and lipids essential for brood development and nurse bee glands.',
        },
      },
      {
        heading: { ar: 'تنوعها وتركيبها', ku: 'جیاوازی و پێکهاتە', en: 'Variability & Composition' },
        body: {
          ar: 'تختلف ألوان حبوب اللقاح وقيمتها الغذائية بشكل واضح تبعاً لأنواع الأزهار التي زارها النحل وموسم الجمع وطريقة التجفيف والتخزين.',
          ku: 'ڕەنگ و بەهای خۆراکی گەردە بەپێی جۆری گوڵ و وەرزی کۆکردنەوە دەگۆڕێت.',
          en: 'Pellet color and nutrient composition vary substantially according to botanical origin, harvest season, and drying/storage methods.',
        },
      },
    ],
    safetyNote: {
      ar: 'ملاحظة سلامة: قد تُسبب حبوب اللقاح حساسية شديدة لمن يعانون من حساسية حبوب اللقاح النباتية. تُحفظ في درجة حرارة منخفضة لتجنب التلف.',
      ku: 'تێبینی سەلامەتی: لەوانەیە هەستیاری دروست بکات لای ئەوانەی هەستیاریان بە گەردەی گوڵ هەیە.',
      en: 'Safety note: Bee pollen can cause allergic reactions in individuals sensitive to plant pollens. Keep cool and dry to preserve quality.',
    },
  },
  {
    slug: 'propolis',
    image: TANEEN_IMAGES.beeProductsFlatlay,
    name: {
      ar: 'العكبر – Propolis',
      ku: 'پرۆپۆلیس – Propolis',
      en: 'Propolis',
    },
    subtitle: {
      ar: 'مادة صمغية تجمعها العاملات من براعم الأشجار لحماية الخلية',
      ku: 'ماددەیەکی ڕەزینی سروشتییە کە هەنگ بۆ پاراستن و داخستنی درزی شانە کۆی دەکاتەوە',
      en: 'Resinous mixture collected from tree buds to protect and seal the hive',
    },
    summary: {
      ar: 'تجمع العاملات الراتنجات النباتية من قلف الأشجار وبراعمها وتمزجها بشمع النحل لتشكيل مادة لاصقة واقية.',
      ku: 'هەنگەکان ڕەزین لە گەڵا و پەلکی دارەکان کۆدەکەنەوە و لەگەڵ مۆم تێکەڵی دەکەن.',
      en: 'Workers harvest botanical resins from tree buds and bark, blending them with beeswax into a protective structural sealant.',
    },
    sections: [
      {
        heading: { ar: 'وظيفته داخل الخلية', ku: 'ئەرکەکەی لە شانەدا', en: 'Function in the Hive' },
        body: {
          ar: 'يستخدم النحل العكبر لإغلاق الشقوق وتقليص فتحة الخلية في الشتاء وطلاء الجدران الداخلية، وتغطية الكائنات الدخيلة الكبيرة التي لا يمكن إخراجها للحد من تحللها.',
          ku: 'بۆ گرتنی درزەکان، تەسککردنەوەی دەرگای شانە و پاراستنی ناوەوەی شانە لە بەکتریا بەکاردێت.',
          en: 'Bees deploy propolis to seal drafts, reinforce comb attachments, narrow hive entrances, and isolate foreign debris that cannot be carried outside.',
        },
      },
      {
        heading: { ar: 'الأبحاث العلمية', ku: 'توێژینەوە زانستییەکان', en: 'Scientific Research Context' },
        body: {
          ar: 'يختلف التركيب الكيميائي للعكبر جذرياً باختلاف الغطاء النباتي في كل بيئة. تدرس الأبحاث المخبرية خصائص الفلافونويدات والمركبات الفينولية فيه، مع استمرار الحاجة لدراسات بشرية واسعة النطاق.',
          ku: 'پێکهاتەی پرۆپۆلیس بەپێی دار و ڕووەکەکانی ناوچەکە دەگۆڕێت و هێشتا لێکۆڵینەوە کلینیکییەکان بەردەوامن.',
          en: 'Propolis chemistry varies widely by local flora. Laboratory studies examine its polyphenols and flavonoids, though standardized large-scale human trials remain ongoing.',
        },
      },
    ],
    safetyNote: {
      ar: 'ملاحظة سلامة: ليس علاجاً طبياً بديلاً عن استشارة الطبيب، وقد يسبب حساسية جلدية أو تحسساً لمن يعانون من حساسية الراتنجات أو منتجات النحل.',
      ku: 'تێبینی سەلامەتی: چارەسەرێکی پزیشکی پشتڕاستکراو نییە و لەوانەیە لای هەندێک کەس هەستیاری دروست بکات.',
      en: 'Safety note: Propolis is not an approved medical cure and may trigger contact dermatitis or allergic responses in sensitive individuals.',
    },
  },
  {
    slug: 'bee-venom',
    image: TANEEN_IMAGES.heroBee,
    name: {
      ar: 'سم النحل – Bee Venom',
      ku: 'ژەهری هەنگ – Bee Venom',
      en: 'Bee Venom',
    },
    subtitle: {
      ar: 'إفراز دفاعي طبيعي تمتلكه الإناث ويُدرس مخبرياً بحذر شديد',
      ku: 'دەردراوێکی بەرگرییە و پێویستی بە وریایی زۆر هەیە بەهۆی مەترسی هەستیاری',
      en: 'Defensive secretion of worker bees studied under strict safety oversight',
    },
    summary: {
      ar: 'سائل حمضي تفرزه غدة السم لدى العاملات والملكات، ويمثل وسيلة دفاعية لحماية المستعمرة من المفترسات.',
      ku: 'شلەیەکی بەرگرییە کە لە ڕژێنی ژەهری هەنگدا دروست دەبێت بۆ پاراستنی شانە.',
      en: 'An acidic fluid synthesized in the venom gland of worker bees and queens, serving primarily as a colony defense mechanism.',
    },
    sections: [
      {
        heading: { ar: 'مكوناته المعروفة', ku: 'پێکهاتە ناسراوەکانی', en: 'Known Components' },
        body: {
          ar: 'يتكون بشكل رئيسي من ببتيدات وبروتينات مثل الميليتين (Melittin) والأبامين وإنزيم الفوسفوليبيز A2، وهي المركبات المسؤولة عن الألم والتفاعل المناعي عند اللسع.',
          ku: 'لە پێکهاتەی وەک مێلیتین (Melittin) و ئەنزیمەکان پێکدێت کە دەبنە هۆی ئازار و کاردانەوەی بەرگری لەش.',
          en: 'Contains peptides and enzymes such as melittin, apamin, and phospholipase A2—the active molecules behind sting pain and immune reactions.',
        },
      },
      {
        heading: { ar: 'الأبحاث والمخاطر', ku: 'توێژینەوە و مەترسییەکان', en: 'Research & Risks' },
        body: {
          ar: 'يُستخدم سم النحل طبياً بشكل معتمد ومحدود في العلاج المناعي تحت إشراف اختصاصي الحساسية لتقليل خطورة صدمة الحساسية لدى المصابين بها. أما الاستخدامات الأخرى فلا تزال قيد البحث وغير معتمدة كعلاج عام.',
          ku: 'بەکارهێنانی لە دەرەوەی چاودێری پزیشکی مەترسی گەورەی هەیە و تەنیا بۆ هەندێک حاڵەتی هەستیاری لەژێر چاودێری پزیشکدا بەکاردێت.',
          en: 'Venom immunotherapy is a medically regulated allergy treatment performed by specialists. Outside controlled clinical care, deliberate stings or venom products carry significant medical risk.',
        },
      },
    ],
    safetyNote: {
      ar: 'تحذير مهم: يمكن أن تسبب لسعات النحل أو مستحضرات السم صدمة حساسية مفرطة (Anaphylaxis) تهدد الحياة. لا يُنصح بتجربة السم أو اللسع المتعمد مطلقاً خارج الإشراف الطبي المتخصص.',
      ku: 'ئاگاداری گرنگ: پێوەدانی هەنگ یان بەکارهێنانی ژەهری هەنگ لەوانەیە ببێتە هۆی هەستیاری مەترسیدار (Anaphylaxis). هەرگیز بەبێ چاودێری پزیشکی بەکاریمەهێنە.',
      en: 'Critical safety warning: Bee venom can provoke severe, life-threatening anaphylactic reactions. Never attempt self-administered bee stings or unverified venom therapies.',
    },
  },
];

export const MYTH_FACT_ITEMS: MythFactItem[] = [
  {
    id: 'all-bees-honey',
    isMyth: true,
    question: {
      ar: 'هل كل أنواع النحل تنتج العسل؟',
      ku: 'ئایا هەموو جۆرەکانی هەنگ هەنگوین بەرهەم دەهێنن؟',
      en: 'Do all bee species produce honey?',
    },
    verdict: { ar: 'خرافة', ku: 'ئەفسانەیە', en: 'Myth' },
    explanation: {
      ar: 'أغلب أنواع النحل المعروفة (أكثر من 20,000 نوع) تعيش بشكل انفرادي ولا تنتج كميات تُجمع من العسل. فقط عدد محدود من الأنواع، أبرزها نحل العسل Apis، تخزن العسل بكميات كبيرة.',
      ku: 'زۆربەی جۆرەکانی هەنگ بە تەنیا دەژین و هەنگوین هەڵناگرن؛ تەنیا کۆمەڵێکی کەم لە جۆرەکانی وەک Apis هەنگوین بەرهەم دەهێنن.',
      en: 'Most of the 20,000+ known bee species are solitary and do not produce harvestable honey. Only a handful—most notably Apis honeybees—store large reserves.',
    },
  },
  {
    id: 'honey-spoilage',
    isMyth: false,
    question: {
      ar: 'هل يمكن للعسل الصافي أن يبقى صالحاً لسنوات طويلة إذا حُفظ جيداً؟',
      ku: 'ئایا هەنگوینی پاک دەتوانێت بۆ چەندین ساڵ بمێنێتەوە؟',
      en: 'Can properly stored pure honey last for decades without spoiling?',
    },
    verdict: { ar: 'حقيقة مشروطة', ku: 'ڕاستییەکی مەرجدارە', en: 'Fact (with proper storage)' },
    explanation: {
      ar: 'بسبب انخفاض نسبة الرطوبة وارتفاع السكريات وحموضته الطبيعية، يصعب نمو البكتيريا داخل العسل الصافي المختوم. لكن تعرضه للرطوبة قد يؤدي إلى تخمره، وقد تتغير خصائصه الحسية والـ HMF مع الحرارة والزمن.',
      ku: 'بەهۆی کەمی ئاو و ترشێتی سروشتییەوە بەکتریا تێیدا گەشە ناکات، بەڵام ئەگەر ئاوی بەربکەوێت دەترشێت.',
      en: 'Low moisture, high sugar concentration, and natural acidity inhibit most microbes in sealed honey. However, absorbed moisture allows fermentation, and prolonged heat alters flavor and raises HMF.',
    },
  },
  {
    id: 'color-quality',
    isMyth: true,
    question: {
      ar: 'هل لون العسل وحده يحدد جودته؟',
      ku: 'ئایا ڕەنگی هەنگوین بە تەنیا کوالێتییەکەی دیاری دەکات؟',
      en: 'Does honey color alone determine quality?',
    },
    verdict: { ar: 'خرافة', ku: 'ئەفسانەیە', en: 'Myth' },
    explanation: {
      ar: 'يتفاوت لون العسل طبيعياً من الأصفر الفاتح إلى الكهرماني الداكن وفقاً للمصدر النباتي والمنطقة والموسم. تحديد الجودة والنقاء يتطلب تحاليل مخبرية معتمدة وليس النظر إلى اللون فقط.',
      ku: 'ڕەنگ بەپێی جۆری گوڵ و ناوچە دەگۆڕێت. کوالێتی تەنیا بە پشکنینی تاقیگەیی دیاری دەکرێت نەک تەنیا ڕەنگ.',
      en: 'Honey ranges naturally from water-white to dark amber depending on nectar origin and season. Authenticity and quality require laboratory testing, not visual color judgment.',
    },
  },
  {
    id: 'all-bees-hives',
    isMyth: true,
    question: {
      ar: 'هل جميع أنواع النحل تعيش في خلايا؟',
      ku: 'ئایا هەموو جۆرەکانی هەنگ لە شانەدا دەژین؟',
      en: 'Do all bees live in hives?',
    },
    verdict: { ar: 'خرافة', ku: 'ئەفسانەیە', en: 'Myth' },
    explanation: {
      ar: 'الغالبية العظمى من النحل البري تبني أعشاشاً فردية في أنفاق التربة أو داخل الخشب أو سيقان النباتات المجوفة.',
      ku: 'زۆرینەی هەنگە کێوییەکان هێلانەی تاکەکەسی لەناو خاک یان داردا دروست دەکەن.',
      en: 'Most wild bees build solitary nests inside underground tunnels, hollow twigs, or wood cavities rather than hives.',
    },
  },
  {
    id: 'crystallization',
    isMyth: true,
    question: {
      ar: 'هل تبلور العسل يعني أنه مغشوش أو مضاف إليه سكر؟',
      ku: 'ئایا شەکرەبەستنی هەنگوین نیشانەی ساختەبوونیەتی؟',
      en: 'Does crystallized honey mean it is adulterated?',
    },
    verdict: { ar: 'خرافة', ku: 'ئەفسانەیە', en: 'Myth' },
    explanation: {
      ar: 'التبلور عملية فيزيائية طبيعية تحدث حين تنفصل جزيئات الغلوكوز عن الماء، وتختلف سرعتها باختلاف نسبة الغلوكوز إلى الفركتوز حسب المصدر النباتي ودرجة الحرارة.',
      ku: 'شەکرەبەستن پڕۆسەیەکی سروشتییە و پەیوەندی بە ڕێژەی گلوکۆز و پلەی گەرمییەوە هەیە.',
      en: 'Crystallization is a natural physical process in which glucose precipitates out of solution; rate depends on floral sugar ratios and cool storage temperatures.',
    },
  },
];

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    term: { ar: 'الرحيق (Nectar)', ku: 'شیلە (Nectar)', en: 'Nectar' },
    definition: {
      ar: 'سائل سكري تفرزه الغدد الرحيقية في النباتات المزهرة لجذب الملقحات.',
      ku: 'شلەیەکی شیرینە کە گوڵەکان بۆ ڕاکێشانی گەردەگرەکان دەریدەدەن.',
      en: 'Sugar-rich liquid produced by floral glands to attract pollinators.',
    },
  },
  {
    term: { ar: 'التلقيح الخلطي (Cross-pollination)', ku: 'گەردەکردنی تێکەڵ (Cross-pollination)', en: 'Cross-pollination' },
    definition: {
      ar: 'انتقال حبوب اللقاح من متك زهرة إلى ميسم زهرة أخرى من النوع النباتي نفسه.',
      ku: 'گواستنەوەی گەردە لە نێرینەی گوڵێکەوە بۆ مێینەی گوڵێکی دیکەی هەمان جۆر.',
      en: 'Transfer of pollen from the anther of one flower to the stigma of another flower of the same species.',
    },
  },
  {
    term: { ar: 'مركب HMF', ku: 'ماددەی HMF', en: 'Hydroxymethylfurfural (HMF)' },
    definition: {
      ar: 'مؤشر كيميائي مخبري يُستخدم في فحوص العسل لتقييم مدى تعرضه للحرارة أو طول فترة التخزين.',
      ku: 'نیشانەیەکی کیمیایی تاقیگەییە بۆ پشکنینی گەرمکردن یان کۆنبوونی هەنگوین.',
      en: 'A chemical indicator measured in honey laboratories to evaluate heating exposure and storage age.',
    },
  },
  {
    term: { ar: 'خبز النحل (Bee Bread)', ku: 'نانی هەنگ (Bee Bread)', en: 'Bee Bread' },
    definition: {
      ar: 'حبوب اللقاح المخزنة والمخمرة داخل العيون السداسية مع إنزيمات وبكتيريا نافعة لتغذية الحضنة.',
      ku: 'گەردەی کۆکراوەی ناو شانەیە کە لەگەڵ ئەنزیمەکان ترشاوە بۆ خۆراکی کرمۆکەکان.',
      en: 'Fermented mixture of stored pollen, nectar, and enzymes used to nourish colony larvae.',
    },
  },
  {
    term: { ar: 'الفيرمونات (Pheromones)', ku: 'فێرمۆنەکان (Pheromones)', en: 'Pheromones' },
    definition: {
      ar: 'إشارات كيميائية يفرزها النحل لتنسيق السلوك داخل المستعمرة والتعرف على الملكة والخطر.',
      ku: 'نیشانە کیمیاییەکانی هەنگە بۆ پەیوەندی و ڕێکخستنی کاری شانە.',
      en: 'Chemical signals secreted by bees to coordinate behavior, colony cohesion, and alarm responses.',
    },
  },
];
