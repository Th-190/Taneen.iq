import type { Timestamp } from 'firebase/firestore';

export type Locale = 'ar' | 'ku' | 'en';
export type TextDirection = 'rtl' | 'ltr';
export type PublishStatus = 'draft' | 'published';

export type PageRoute =
  | 'home'
  | 'bee-world'
  | 'bee-products'
  | 'iraqi-honey'
  | 'pollination'
  | 'knowledge'
  | 'library'
  | 'articles'
  | 'article-detail'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'admin'
  | 'not-found';

export interface ArticleTranslation {
  title: string;
  excerpt: string;
  content: string;
  status: PublishStatus;
  seoTitle: string;
  seoDescription: string;
  altText: string;
}

export interface ArticleRecord {
  id: string;
  slug: string;
  categoryId: string;
  coverImage: string;
  sourceIds: string[];
  isPublished: boolean;
  featured: boolean;
  authorUid: string;
  ar: ArticleTranslation;
  ku: ArticleTranslation;
  en: ArticleTranslation;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  nameAr: string;
  nameKu: string;
  nameEn: string;
  descriptionAr: string;
  descriptionKu: string;
  descriptionEn: string;
  order: number;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ScientificSourceRecord {
  id: string;
  title: string;
  organization: string;
  url: string;
  publishedDate: string;
  notes: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type MediaType = 'video' | 'reel' | 'interview' | 'infographic';

export interface MediaItemRecord {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  language: Locale | 'all';
  mediaType: MediaType;
  youtubeUrl: string;
  thumbnailUrl: string;
  isPublished: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type MediaAssetVisibility = 'public' | 'draft';
export type MediaContentType = 'image/jpeg' | 'image/png' | 'image/webp';

export interface MediaAssetRecord {
  id: string;
  name: string;
  fileName: string;
  storagePath: string;
  url: string;
  altText: string;
  contentType: MediaContentType;
  sizeBytes: number;
  width: number;
  height: number;
  visibility: MediaAssetVisibility;
  uploadedByUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type EncyclopediaDomain = 'bee-world' | 'iraqi-honey' | 'pollination' | 'knowledge';

export interface EncyclopediaEntryRecord {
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
  authorUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ProductSectionItem {
  heading: string;
  body: string;
}

export interface ProductTranslation {
  name: string;
  subtitle: string;
  summary: string;
  sections: ProductSectionItem[];
  scientificNote: string;
}

export interface BeeProductRecord {
  id: string;
  slug: string;
  order: number;
  coverImage: string;
  isPublished: boolean;
  ar: ProductTranslation;
  ku: ProductTranslation;
  en: ProductTranslation;
  updatedAt: Timestamp | null;
}

export interface HomeSettingsRecord {
  heroTitleAr: string;
  heroTitleKu: string;
  heroTitleEn: string;
  heroSubtitleAr: string;
  heroSubtitleKu: string;
  heroSubtitleEn: string;
  heroImage: string;
  iraqiHoneyImage: string;
  pollinationImage: string;
  sectionOrder: string[];
  updatedAt: Timestamp | null;
}

export type CollaborationType =
  | 'general'
  | 'beekeeper'
  | 'researcher'
  | 'agriculture'
  | 'education'
  | 'media';

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  collaborationType: CollaborationType;
  locale: Locale;
  status: 'new' | 'reviewed';
  createdAt: Timestamp | null;
}
