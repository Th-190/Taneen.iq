import type { EncyclopediaDomain, Locale } from '../types';

export interface EncyclopediaSectionDef {
  key: string;
  label: Record<Locale, string>;
}

export interface EncyclopediaDomainDef {
  key: EncyclopediaDomain;
  label: Record<Locale, string>;
  sections: EncyclopediaSectionDef[];
}

export const ENCYCLOPEDIA_DOMAINS: EncyclopediaDomainDef[] = [
  {
    key: 'bee-world',
    label: {
      ar: 'عالم النحل',
      ku: 'جیهانی هەنگ',
      en: 'Bee World',
    },
    sections: [
      { key: 'types', label: { ar: 'أنواع النحل', ku: 'جۆرەکانی هەنگ', en: 'Types of Bees' } },
      { key: 'colony', label: { ar: 'مملكة النحل', ku: 'پاشایەتی هەنگ', en: 'The Bee Colony' } },
      {
        key: 'castes',
        label: {
          ar: 'الملكة والعاملات والذكور',
          ku: 'شاژن و کرێکار و نێرەکان',
          en: 'Queen, Workers & Drones',
        },
      },
      { key: 'lifecycle', label: { ar: 'دورة حياة النحلة', ku: 'سوڕی ژیانی هەنگ', en: 'Life Cycle' } },
      { key: 'hive-life', label: { ar: 'حياة الخلية', ku: 'ژیانی ناو شانە', en: 'Life Inside the Hive' } },
      {
        key: 'waggle-dance',
        label: { ar: 'لغة النحل والرقص', ku: 'زمانی هەنگ و سەما', en: 'Bee Language & Dance' },
      },
      { key: 'nutrition', label: { ar: 'غذاء النحل', ku: 'خۆراکی هەنگ', en: 'Honeybee Nutrition' } },
      {
        key: 'beekeeping-basics',
        label: { ar: 'تربية النحل', ku: 'هەنگەوانی', en: 'Beekeeping Basics' },
      },
    ],
  },
  {
    key: 'iraqi-honey',
    label: {
      ar: 'العسل العراقي',
      ku: 'هەنگوینی عێراقی',
      en: 'Iraqi Honey',
    },
    sections: [
      {
        key: 'history',
        label: { ar: 'تاريخ تربية النحل', ku: 'مێژووی هەنگەوانی', en: 'Beekeeping Heritage' },
      },
      { key: 'nectar-sources', label: { ar: 'مصادر الرحيق', ku: 'سەرچاوەکانی شیلە', en: 'Nectar Sources' } },
      {
        key: 'flowering-plants',
        label: { ar: 'النباتات المزهرة', ku: 'ڕووەکە گوڵدارەکان', en: 'Flowering Plants' },
      },
      { key: 'quality', label: { ar: 'جودة العسل', ku: 'کوالێتی هەنگوین', en: 'Honey Quality' } },
      { key: 'lab-tests', label: { ar: 'الفحوصات', ku: 'پشکنینەکان', en: 'Laboratory Tests' } },
      { key: 'storage', label: { ar: 'التخزين', ku: 'هەڵگرتن', en: 'Storage' } },
      { key: 'adulteration', label: { ar: 'الغش', ku: 'ساختەکاری', en: 'Adulteration' } },
      {
        key: 'beekeeper-stories',
        label: { ar: 'قصص النحالين', ku: 'چیرۆکی هەنگەوانان', en: 'Beekeeper Stories' },
      },
    ],
  },
  {
    key: 'pollination',
    label: {
      ar: 'التلقيح والبيئة',
      ku: 'گەردەکردن و ژینگە',
      en: 'Pollination & Environment',
    },
    sections: [
      { key: 'process', label: { ar: 'عملية التلقيح', ku: 'پڕۆسەی گەردەکردن', en: 'Pollination Process' } },
      {
        key: 'crops',
        label: { ar: 'أهمية النحل للمحاصيل', ku: 'گرنگی هەنگ بۆ بەرهەم', en: 'Bees & Crops' },
      },
      { key: 'biodiversity', label: { ar: 'التنوع الحيوي', ku: 'فرەچەشنی ژینگەیی', en: 'Biodiversity' } },
      {
        key: 'attracting-plants',
        label: {
          ar: 'النباتات الجاذبة للنحل',
          ku: 'ڕووەکە سەرنجڕاکێشەکان بۆ هەنگ',
          en: 'Bee-Attracting Plants',
        },
      },
      {
        key: 'threats-pesticides',
        label: { ar: 'المبيدات والتهديدات', ku: 'دەرمان و هەڕەشەکان', en: 'Pesticides & Threats' },
      },
      {
        key: 'protection',
        label: { ar: 'حماية الملقحات', ku: 'پاراستنی گەردەگرەکان', en: 'Pollinator Protection' },
      },
    ],
  },
  {
    key: 'knowledge',
    label: {
      ar: 'المعرفة والتوعية',
      ku: 'زانست و هۆشیاری',
      en: 'Knowledge & Awareness',
    },
    sections: [
      { key: 'did-you-know', label: { ar: 'هل تعلم؟', ku: 'ئایا دەزانیت؟', en: 'Did You Know?' } },
      {
        key: 'myth-fact',
        label: { ar: 'خرافة أم حقيقة؟', ku: 'ئەفسانەیە یان ڕاستییە؟', en: 'Myth or Fact?' },
      },
      { key: 'faq', label: { ar: 'الأسئلة والأجوبة', ku: 'پرسیار و وەڵام', en: 'Q&A' } },
      {
        key: 'glossary',
        label: { ar: 'المصطلحات العلمية', ku: 'زاراوە زانستییەکان', en: 'Scientific Glossary' },
      },
      {
        key: 'studies',
        label: { ar: 'تبسيط الدراسات', ku: 'ئاسانکردنی توێژینەوەکان', en: 'Simplified Studies' },
      },
    ],
  },
];

export function getDomainDef(domain: EncyclopediaDomain): EncyclopediaDomainDef {
  return ENCYCLOPEDIA_DOMAINS.find((d) => d.key === domain) || ENCYCLOPEDIA_DOMAINS[0];
}

export function getSectionLabel(domain: EncyclopediaDomain, sectionKey: string, locale: Locale): string {
  const def = getDomainDef(domain);
  const found = def.sections.find((s) => s.key === sectionKey);
  return found ? found.label[locale] : sectionKey;
}
