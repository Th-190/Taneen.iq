import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  ArticleRecord,
  BeeProductRecord,
  CategoryRecord,
  CollaborationType,
  ContactMessageRecord,
  EncyclopediaEntryRecord,
  HomeSettingsRecord,
  Locale,
  MediaItemRecord,
  ScientificSourceRecord,
} from '../types';

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function fetchPublishedArticles(maxCount = 24): Promise<ArticleRecord[]> {
  try {
    const q = query(
      collection(db, 'articles'),
      where('isPublished', '==', true),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ArticleRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'articles');
  }
}

export async function fetchAllArticlesAdmin(maxCount = 60): Promise<ArticleRecord[]> {
  try {
    const q = query(collection(db, 'articles'), orderBy('updatedAt', 'desc'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ArticleRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'articles');
  }
}

export async function fetchCategories(): Promise<CategoryRecord[]> {
  try {
    const q = query(collection(db, 'categories'), orderBy('order', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as CategoryRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'categories');
  }
}

export async function fetchSources(): Promise<ScientificSourceRecord[]> {
  try {
    const q = query(collection(db, 'sources'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ScientificSourceRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'sources');
  }
}

export async function fetchPublishedArticleBySlug(
  slug: string,
  locale: Locale
): Promise<ArticleRecord | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!/^[a-z0-9-]{2,120}$/.test(cleanSlug)) return null;

  try {
    const q = query(
      collection(db, 'articles'),
      where('isPublished', '==', true),
      where('slug', '==', cleanSlug),
      where(`${locale}.status`, '==', 'published'),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as ArticleRecord;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `articles?slug=${cleanSlug}&locale=${locale}`);
  }
}

export async function fetchCategoryById(id: string): Promise<CategoryRecord | null> {
  const cleanId = id.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanId)) return null;

  try {
    const snap = await getDoc(doc(db, 'categories', cleanId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as CategoryRecord;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `categories/${cleanId}`);
  }
}

export async function fetchSourcesByIds(ids: string[]): Promise<ScientificSourceRecord[]> {
  const safeIds = Array.from(
    new Set(ids.map((id) => id.trim()).filter((id) => /^[a-zA-Z0-9_-]{1,128}$/.test(id)))
  ).slice(0, 10);

  if (safeIds.length === 0) return [];

  try {
    const snaps = await Promise.all(
      safeIds.map((id) => getDoc(doc(db, 'sources', id)))
    );
    return snaps
      .filter((snap) => snap.exists())
      .map((snap) => ({ id: snap.id, ...snap.data() } as ScientificSourceRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'sources');
  }
}

export async function fetchPublishedMedia(maxCount = 30): Promise<MediaItemRecord[]> {
  try {
    const q = query(
      collection(db, 'videos'),
      where('isPublished', '==', true),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as MediaItemRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'videos');
  }
}

export async function fetchAllMediaAdmin(maxCount = 60): Promise<MediaItemRecord[]> {
  try {
    const q = query(collection(db, 'videos'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as MediaItemRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'videos');
  }
}

function compareProducts(a: BeeProductRecord, b: BeeProductRecord): number {
  const aOrder = Number.isFinite(a.order) ? a.order : Number.MAX_SAFE_INTEGER;
  const bOrder = Number.isFinite(b.order) ? b.order : Number.MAX_SAFE_INTEGER;
  if (aOrder !== bOrder) return aOrder - bOrder;
  return (a.slug || a.id).localeCompare(b.slug || b.id);
}

/**
 * Public Bee Products query. The isPublished filter is required by
 * `match /products` list rules so drafts are never returned to visitors.
 * Sorting is done client-side to avoid requiring a composite index.
 */
export async function fetchPublishedProducts(maxCount = 60): Promise<BeeProductRecord[]> {
  try {
    const q = query(
      collection(db, 'products'),
      where('isPublished', '==', true),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() } as BeeProductRecord))
      .sort(compareProducts);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
  }
}

export async function fetchAllProductsAdmin(maxCount = 100): Promise<BeeProductRecord[]> {
  try {
    const q = query(collection(db, 'products'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() } as BeeProductRecord))
      .sort(compareProducts);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'products');
  }
}

export interface ContentReference {
  type: 'article' | 'encyclopedia' | 'video';
  id: string;
  label: string;
  published: boolean;
}

const REFERENCE_QUERY_LIMIT = 50;

function articleReferenceLabel(data: Partial<ArticleRecord>, fallbackId: string): string {
  return data.ar?.title || data.en?.title || data.ku?.title || data.slug || fallbackId;
}

/**
 * Finds content that references a category by its immutable document ID.
 * Used to block deletion instead of silently orphaning published/admin content.
 */
export async function findCategoryReferences(categoryId: string): Promise<ContentReference[]> {
  const cleanId = categoryId.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanId)) return [];

  try {
    const [articleSnap, encSnap, videoSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, 'articles'),
          where('categoryId', '==', cleanId),
          limit(REFERENCE_QUERY_LIMIT)
        )
      ),
      getDocs(
        query(
          collection(db, 'encyclopediaEntries'),
          where('categoryId', '==', cleanId),
          limit(REFERENCE_QUERY_LIMIT)
        )
      ),
      getDocs(
        query(
          collection(db, 'videos'),
          where('categoryId', '==', cleanId),
          limit(REFERENCE_QUERY_LIMIT)
        )
      ),
    ]);

    const refs: ContentReference[] = [];
    articleSnap.forEach((d) => {
      const data = d.data() as Partial<ArticleRecord>;
      refs.push({
        type: 'article',
        id: d.id,
        label: articleReferenceLabel(data, d.id),
        published: Boolean(data.isPublished),
      });
    });
    encSnap.forEach((d) => {
      const data = d.data() as Partial<EncyclopediaEntryRecord>;
      refs.push({
        type: 'encyclopedia',
        id: d.id,
        label: data.title || data.slug || d.id,
        published: Boolean(data.isPublished),
      });
    });
    videoSnap.forEach((d) => {
      const data = d.data() as Partial<MediaItemRecord>;
      refs.push({
        type: 'video',
        id: d.id,
        label: data.title || d.id,
        published: Boolean(data.isPublished),
      });
    });
    return refs;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `categories?references=${cleanId}`);
  }
}

/**
 * Finds articles and encyclopedia entries that link a scientific source via sourceIds.
 * Used to block deletion instead of leaving broken references on public pages.
 */
export async function findSourceReferences(sourceId: string): Promise<ContentReference[]> {
  const cleanId = sourceId.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanId)) return [];

  try {
    const [articleSnap, encSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, 'articles'),
          where('sourceIds', 'array-contains', cleanId),
          limit(REFERENCE_QUERY_LIMIT)
        )
      ),
      getDocs(
        query(
          collection(db, 'encyclopediaEntries'),
          where('sourceIds', 'array-contains', cleanId),
          limit(REFERENCE_QUERY_LIMIT)
        )
      ),
    ]);

    const refs: ContentReference[] = [];
    articleSnap.forEach((d) => {
      const data = d.data() as Partial<ArticleRecord>;
      refs.push({
        type: 'article',
        id: d.id,
        label: articleReferenceLabel(data, d.id),
        published: Boolean(data.isPublished),
      });
    });
    encSnap.forEach((d) => {
      const data = d.data() as Partial<EncyclopediaEntryRecord>;
      refs.push({
        type: 'encyclopedia',
        id: d.id,
        label: data.title || data.slug || d.id,
        published: Boolean(data.isPublished),
      });
    });
    return refs;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `sources?references=${cleanId}`);
  }
}

export async function fetchHomeSettings(): Promise<HomeSettingsRecord | null> {
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'home'));
    if (!snap.exists()) return null;
    return snap.data() as HomeSettingsRecord;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'siteSettings/home');
  }
}

export async function saveHomeSettings(payload: Omit<HomeSettingsRecord, 'updatedAt'>): Promise<void> {
  try {
    const ref = doc(db, 'siteSettings', 'home');
    await setDoc(ref, { ...payload, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'siteSettings/home');
  }
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
  collaborationType: CollaborationType;
  locale: Locale;
}): Promise<void> {
  const id = makeSafeId('msg');
  try {
    await setDoc(doc(db, 'contactMessages', id), {
      name: payload.name.trim().slice(0, 150),
      email: payload.email.trim().slice(0, 200),
      subject: payload.subject.trim().slice(0, 200),
      message: payload.message.trim().slice(0, 3000),
      collaborationType: payload.collaborationType,
      locale: payload.locale,
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `contactMessages/${id}`);
  }
}

export async function fetchContactMessagesAdmin(): Promise<ContactMessageRecord[]> {
  try {
    const q = query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ContactMessageRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'contactMessages');
  }
}

export async function markMessageReviewed(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status: 'reviewed' });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `contactMessages/${id}`);
  }
}

export type DeletableCollection =
  | 'articles'
  | 'categories'
  | 'sources'
  | 'videos'
  | 'products'
  | 'contactMessages';

export async function deleteDocByPath(col: DeletableCollection, id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, col, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${col}/${id}`);
  }
}

export function extractYouTubeEmbedUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.replace(/^www\./, '');
    let videoId: string | null = null;
    if (host === 'youtu.be') {
      videoId = parsed.pathname.slice(1).split('/')[0] || null;
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v');
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || null;
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || null;
      }
    }
    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
    return `https://www.youtube.com/embed/${videoId}`;
  } catch {
    return null;
  }
}
