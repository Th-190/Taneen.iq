import { UI_DICT } from '../i18n/translations';
import type { CategoryRecord, Locale } from '../types';

export interface SystemCategoryDef {
  id: string;
  label: Record<Locale, string>;
}

export const SYSTEM_CATEGORIES: SystemCategoryDef[] = [
  {
    id: 'bee-world',
    label: {
      ar: UI_DICT.ar.nav.beeWorld,
      ku: UI_DICT.ku.nav.beeWorld,
      en: UI_DICT.en.nav.beeWorld,
    },
  },
  {
    id: 'bee-products',
    label: {
      ar: UI_DICT.ar.nav.beeProducts,
      ku: UI_DICT.ku.nav.beeProducts,
      en: UI_DICT.en.nav.beeProducts,
    },
  },
  {
    id: 'iraqi-honey',
    label: {
      ar: UI_DICT.ar.nav.iraqiHoney,
      ku: UI_DICT.ku.nav.iraqiHoney,
      en: UI_DICT.en.nav.iraqiHoney,
    },
  },
  {
    id: 'pollination',
    label: {
      ar: UI_DICT.ar.nav.pollination,
      ku: UI_DICT.ku.nav.pollination,
      en: UI_DICT.en.nav.pollination,
    },
  },
];

export function resolveCategoryLabel(
  categoryId: string,
  categories: CategoryRecord[],
  locale: Locale
): string {
  const matched = categories.find((c) => c.id === categoryId || c.slug === categoryId);
  if (matched) {
    if (locale === 'ar' && matched.nameAr.trim()) return matched.nameAr;
    if (locale === 'ku' && matched.nameKu.trim()) return matched.nameKu;
    if (locale === 'en' && matched.nameEn.trim()) return matched.nameEn;
    return matched.nameEn || matched.nameAr || matched.nameKu;
  }

  const system = SYSTEM_CATEGORIES.find((c) => c.id === categoryId);
  if (system) return system.label[locale];

  return UI_DICT[locale].nav.articles;
}

export const DEFAULT_HOME_SECTION_ORDER = [
  'hero',
  'about',
  'bee-world',
  'products',
  'iraqi-honey',
  'pollination',
  'articles',
  'media',
] as const;

export type HomeSectionKey = (typeof DEFAULT_HOME_SECTION_ORDER)[number];

export function normalizeSectionOrder(input?: string[]): HomeSectionKey[] {
  const allowed = new Set<string>(DEFAULT_HOME_SECTION_ORDER);
  const seen = new Set<string>();
  const result: HomeSectionKey[] = [];

  if (Array.isArray(input)) {
    for (const key of input) {
      if (allowed.has(key) && !seen.has(key)) {
        seen.add(key);
        result.push(key as HomeSectionKey);
      }
    }
  }

  for (const key of DEFAULT_HOME_SECTION_ORDER) {
    if (!seen.has(key)) {
      result.push(key);
    }
  }

  return result;
}
