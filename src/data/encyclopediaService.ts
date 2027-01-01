import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { EncyclopediaDomain, EncyclopediaEntryRecord, Locale } from '../types';
import {
  buildStaticMigrationEntries,
  type EncyclopediaMigrationDraft,
} from './encyclopediaStaticData';

const CACHE_PREFIX = 'taneen_enc_v1_';

interface CachedPayload {
  savedAt: number;
  entries: Omit<EncyclopediaEntryRecord, 'createdAt' | 'updatedAt'>[];
}

function cacheKey(domain: EncyclopediaDomain, locale: Locale): string {
  return `${CACHE_PREFIX}${domain}_${locale}`;
}

export function readCachedEncyclopediaEntries(
  domain: EncyclopediaDomain,
  locale: Locale
): EncyclopediaEntryRecord[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(cacheKey(domain, locale));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPayload;
    if (!Array.isArray(parsed.entries)) return null;
    return parsed.entries.map((item) => ({
      ...item,
      createdAt: null,
      updatedAt: null,
    }));
  } catch {
    return null;
  }
}

function writeCachedEncyclopediaEntries(
  domain: EncyclopediaDomain,
  locale: Locale,
  entries: EncyclopediaEntryRecord[]
): void {
  if (typeof window === 'undefined') return;
  try {
    const compact = entries.map(({ createdAt: _c, updatedAt: _u, ...rest }) => rest);
    const payload: CachedPayload = { savedAt: Date.now(), entries: compact };
    window.localStorage.setItem(cacheKey(domain, locale), JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export async function fetchPublishedEncyclopedia(
  domain: EncyclopediaDomain,
  locale: Locale,
  maxCount = 60
): Promise<EncyclopediaEntryRecord[]> {
  try {
    const q = query(
      collection(db, 'encyclopediaEntries'),
      where('domain', '==', domain),
      where('locale', '==', locale),
      where('isPublished', '==', true),
      limit(maxCount)
    );
    const snap = await getDocs(q);
    const list = snap.docs
      .map((d) => ({ id: d.id, ...d.data() } as EncyclopediaEntryRecord))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    writeCachedEncyclopediaEntries(domain, locale, list);
    return list;
  } catch (err) {
    console.warn(`Failed to fetch encyclopedia/${domain}/${locale}; falling back to cache/static.`, err);
    return readCachedEncyclopediaEntries(domain, locale) || [];
  }
}

export async function fetchEncyclopediaAdmin(
  domain?: EncyclopediaDomain,
  locale?: Locale,
  maxCount = 120
): Promise<EncyclopediaEntryRecord[]> {
  try {
    const constraints = [];
    if (domain) constraints.push(where('domain', '==', domain));
    if (locale) constraints.push(where('locale', '==', locale));
    constraints.push(limit(maxCount));

    const q = query(collection(db, 'encyclopediaEntries'), ...constraints);
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() } as EncyclopediaEntryRecord))
      .sort((a, b) => {
        if (a.domain !== b.domain) return a.domain.localeCompare(b.domain);
        if ((a.order || 0) !== (b.order || 0)) return (a.order || 0) - (b.order || 0);
        return a.slug.localeCompare(b.slug);
      });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'encyclopediaEntries');
  }
}

export async function saveEncyclopediaEntry(
  id: string,
  payload: Omit<EncyclopediaEntryRecord, 'id' | 'authorUid' | 'createdAt' | 'updatedAt'>,
  authorUid: string,
  isUpdate: boolean
): Promise<void> {
  const cleanPayload = {
    slug: payload.slug.trim().toLowerCase().slice(0, 120),
    domain: payload.domain,
    sectionKey: payload.sectionKey.trim().toLowerCase().slice(0, 60),
    categoryId: payload.categoryId.trim().slice(0, 128),
    locale: payload.locale,
    title: payload.title.trim().slice(0, 200),
    description: payload.description.trim().slice(0, 800),
    content: payload.content.trim().slice(0, 25000),
    coverImage: payload.coverImage.trim().slice(0, 500),
    facts: payload.facts.map((f) => f.trim()).filter(Boolean).slice(0, 12),
    isMyth: Boolean(payload.isMyth),
    verdict: payload.verdict.trim().slice(0, 120),
    sourceIds: payload.sourceIds.map((s) => s.trim()).filter(Boolean).slice(0, 10),
    sourceLabel: payload.sourceLabel.trim().slice(0, 200),
    sourceUrl: payload.sourceUrl.trim().slice(0, 500),
    order: Number.isFinite(payload.order) ? payload.order : 0,
    status: payload.status,
    isPublished: payload.status === 'published',
  };

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'encyclopediaEntries', id), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'encyclopediaEntries', id), {
        ...cleanPayload,
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(
      err,
      isUpdate ? OperationType.UPDATE : OperationType.CREATE,
      `encyclopediaEntries/${id}`
    );
  }
}

export async function deleteEncyclopediaEntry(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'encyclopediaEntries', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `encyclopediaEntries/${id}`);
  }
}

export interface MigrationImportResult {
  created: number;
  skipped: number;
  total: number;
}

/**
 * Explicit admin-triggered migration helper for a single domain and language.
 * Uses deterministic document IDs and skips existing documents so admin edits
 * are never overwritten.
 */
export async function importStaticDomainEntries(
  domain: EncyclopediaDomain,
  locale: Locale,
  authorUid: string
): Promise<MigrationImportResult> {
  const drafts: EncyclopediaMigrationDraft[] = buildStaticMigrationEntries(domain, locale);
  let created = 0;
  let skipped = 0;

  for (const draft of drafts) {
    const ref = doc(db, 'encyclopediaEntries', draft.id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      skipped += 1;
      continue;
    }
    await setDoc(ref, {
      slug: draft.slug,
      domain: draft.domain,
      sectionKey: draft.sectionKey,
      categoryId: draft.categoryId,
      locale: draft.locale,
      title: draft.title.slice(0, 200),
      description: draft.description.slice(0, 800),
      content: draft.content.slice(0, 25000),
      coverImage: draft.coverImage.slice(0, 500),
      facts: draft.facts.slice(0, 12),
      isMyth: draft.isMyth,
      verdict: draft.verdict.slice(0, 120),
      sourceIds: draft.sourceIds.slice(0, 10),
      sourceLabel: draft.sourceLabel.slice(0, 200),
      sourceUrl: draft.sourceUrl.slice(0, 500),
      order: draft.order,
      status: draft.status,
      isPublished: draft.isPublished,
      authorUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    created += 1;
  }

  return { created, skipped, total: drafts.length };
}
