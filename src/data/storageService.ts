import {
  collection,
  deleteDoc,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  type DocumentData,
  type QueryConstraint,
  type QueryDocumentSnapshot,
  type QuerySnapshot,
} from 'firebase/firestore';
import {
  deleteObject,
  getBlob,
  getDownloadURL,
  ref,
  uploadBytesResumable,
  type UploadTask,
} from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from '../firebase';
import type {
  ArticleRecord,
  BeeProductRecord,
  EncyclopediaEntryRecord,
  HomeSettingsRecord,
  MediaAssetRecord,
  MediaAssetVisibility,
  MediaItemRecord,
} from '../types';
import type { OptimizedImageResult } from '../utils/imageOptimizer';
import { makeSafeId } from './firestoreService';

export interface MediaReference {
  type: 'article' | 'video' | 'product' | 'home' | 'encyclopedia';
  id: string;
  label: string;
  published: boolean;
}

export interface StorageErrorInfo {
  message: string;
  bucketMissing: boolean;
  cancelled: boolean;
  code: string;
}

export function describeStorageError(error: unknown): StorageErrorInfo {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (code === 'storage/canceled' || lower.includes('canceled') || lower.includes('cancelled')) {
    return {
      code,
      cancelled: true,
      bucketMissing: false,
      message: 'تم إلغاء الرفع / Upload canceled.',
    };
  }

  if (
    code === 'storage/bucket-not-found' ||
    code === 'storage/project-not-found' ||
    lower.includes('bucket') ||
    lower.includes('404') ||
    (code === 'storage/unknown' && lower.includes('not found'))
  ) {
    return {
      code,
      cancelled: false,
      bucketMissing: true,
      message:
        'حاوية Firebase Storage غير مفعّلة بعد لهذا المشروع (HTTP 404). يرجى تفعيل Storage يدوياً من لوحة Firebase ثم رفع قواعد storage.rules.',
    };
  }

  if (code === 'storage/unauthorized' || code === 'storage/unauthenticated') {
    return {
      code,
      cancelled: false,
      bucketMissing: false,
      message:
        'صلاحية الرفع مرفوضة. تأكد من تسجيل الدخول بحساب المشرف الموثق ونشر قواعد storage.rules.',
    };
  }

  if (code === 'storage/quota-exceeded') {
    return {
      code,
      cancelled: false,
      bucketMissing: false,
      message: 'تم تجاوز حصة Firebase Storage المتاحة. راجع خطة المشروع في Firebase Console.',
    };
  }

  if (code === 'storage/retry-limit-exceeded') {
    return {
      code,
      cancelled: false,
      bucketMissing: false,
      message: 'تعذّر الاتصال أثناء الرفع بعد عدة محاولات. تحقق من الشبكة ثم أعد المحاولة.',
    };
  }

  return {
    code,
    cancelled: false,
    bucketMissing: false,
    message: `فشل الرفع (${code || 'error'}): ${raw}`,
  };
}

export interface UploadMediaHandle {
  task: UploadTask;
  promise: Promise<MediaAssetRecord>;
  cancel: () => boolean;
}

export function startMediaAssetUpload(params: {
  optimized: OptimizedImageResult;
  displayName?: string;
  altText?: string;
  visibility?: MediaAssetVisibility;
  onProgress?: (percent: number) => void;
}): UploadMediaHandle {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول كمشرف لرفع الصور.');
  }

  const visibility: MediaAssetVisibility = params.visibility ?? 'public';
  const fileName = params.optimized.fileName;
  const folder = visibility === 'public' ? 'media/public' : 'media/drafts';
  const storagePath = `${folder}/${fileName}`;
  const storageRef = ref(storage, storagePath);

  const task = uploadBytesResumable(storageRef, params.optimized.blob, {
    contentType: params.optimized.contentType,
    cacheControl:
      visibility === 'public'
        ? 'public,max-age=31536000,immutable'
        : 'private,max-age=3600',
  });

  const promise = new Promise<MediaAssetRecord>((resolve, reject) => {
    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && params.onProgress) {
          const pct = Math.min(100, Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
          params.onProgress(pct);
        }
      },
      (err) => {
        reject(err);
      },
      async () => {
        try {
          // Do not mint permanent public download URLs for private draft images.
          const url = visibility === 'public' ? await getDownloadURL(task.snapshot.ref) : '';
          const id = makeSafeId('img');
          const safeName = (params.displayName?.trim() || params.optimized.displayName || 'TANEEN Image').slice(0, 150);
          const safeAlt = (params.altText?.trim() || '').slice(0, 250);

          await setDoc(doc(db, 'mediaAssets', id), {
            name: safeName,
            fileName,
            storagePath,
            url,
            altText: safeAlt,
            contentType: params.optimized.contentType,
            sizeBytes: params.optimized.sizeBytes,
            width: params.optimized.width,
            height: params.optimized.height,
            visibility,
            uploadedByUid: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          const snap = await getDoc(doc(db, 'mediaAssets', id));
          resolve({ id: snap.id, ...snap.data() } as MediaAssetRecord);
        } catch (metaErr) {
          // Avoid leaving an orphaned file in Storage if Firestore metadata write fails.
          try {
            await deleteObject(storageRef);
          } catch {
            // Best-effort cleanup only.
          }
          reject(metaErr);
        }
      }
    );
  });

  return {
    task,
    promise,
    cancel: () => task.cancel(),
  };
}

export async function fetchMediaAssetsAdmin(maxCount = 100): Promise<MediaAssetRecord[]> {
  try {
    const q = query(collection(db, 'mediaAssets'), orderBy('createdAt', 'desc'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as MediaAssetRecord));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'mediaAssets');
  }
}

export async function updateMediaAssetMeta(
  id: string,
  payload: { name: string; altText: string }
): Promise<void> {
  const safeName = payload.name.trim().slice(0, 150);
  if (!safeName) {
    throw new Error('Image name is required.');
  }
  const safeAlt = payload.altText.trim().slice(0, 250);
  try {
    await updateDoc(doc(db, 'mediaAssets', id), {
      name: safeName,
      altText: safeAlt,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `mediaAssets/${id}`);
  }
}

export async function getDraftMediaObjectUrl(storagePath: string): Promise<string> {
  if (!storagePath.startsWith('media/drafts/')) {
    throw new Error('Invalid draft storage path.');
  }
  const blob = await getBlob(ref(storage, storagePath));
  return URL.createObjectURL(blob);
}

const REFERENCE_PAGE_SIZE = 100;
const REFERENCE_MAX_DOCS_PER_COLLECTION = 5000;

async function scanCollectionDocs(collectionName: string): Promise<QueryDocumentSnapshot[]> {
  const allDocs: QueryDocumentSnapshot[] = [];
  let cursor: QueryDocumentSnapshot | null = null;

  while (true) {
    const constraints: QueryConstraint[] = cursor
      ? [orderBy(documentId()), startAfter(cursor), limit(REFERENCE_PAGE_SIZE)]
      : [orderBy(documentId()), limit(REFERENCE_PAGE_SIZE)];
    const snap: QuerySnapshot<DocumentData> = await getDocs(
      query(collection(db, collectionName), ...constraints)
    );
    if (snap.empty) break;

    allDocs.push(...snap.docs);
    if (allDocs.length >= REFERENCE_MAX_DOCS_PER_COLLECTION && snap.size === REFERENCE_PAGE_SIZE) {
      throw new Error(
        `Reference scan for "${collectionName}" exceeded the safety limit. Deletion blocked until references are verified.`
      );
    }
    if (snap.size < REFERENCE_PAGE_SIZE) break;
    cursor = snap.docs[snap.docs.length - 1];
  }

  return allDocs;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesAsset(value: string | undefined, asset: MediaAssetRecord): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (asset.url && (trimmed === asset.url || trimmed.includes(asset.url))) return true;
  if (asset.storagePath) {
    if (trimmed === asset.storagePath) return true;
    const encodedPath = encodeURIComponent(asset.storagePath);
    const pathPattern = new RegExp(`/o/${escapeRegExp(encodedPath)}(?:\\?|\\s|["')\\]]|$)`);
    if (pathPattern.test(trimmed)) return true;
  }
  return false;
}

export async function findMediaAssetReferences(asset: MediaAssetRecord): Promise<MediaReference[]> {
  const refs: MediaReference[] = [];

  const [articlesDocs, videosDocs, productsDocs, encDocs, homeSnap] = await Promise.all([
    scanCollectionDocs('articles'),
    scanCollectionDocs('videos'),
    scanCollectionDocs('products'),
    scanCollectionDocs('encyclopediaEntries'),
    getDoc(doc(db, 'siteSettings', 'home')),
  ]);

  articlesDocs.forEach((d) => {
    const data = d.data() as ArticleRecord;
    const inCover = matchesAsset(data.coverImage, asset);
    const inBody =
      matchesAsset(data.ar?.content, asset) ||
      matchesAsset(data.ku?.content, asset) ||
      matchesAsset(data.en?.content, asset);
    if (inCover || inBody) {
      refs.push({
        type: 'article',
        id: d.id,
        label: data.ar?.title || data.en?.title || data.ku?.title || data.slug || d.id,
        published: Boolean(data.isPublished),
      });
    }
  });

  videosDocs.forEach((d) => {
    const data = d.data() as MediaItemRecord;
    if (matchesAsset(data.thumbnailUrl, asset)) {
      refs.push({
        type: 'video',
        id: d.id,
        label: data.title || d.id,
        published: Boolean(data.isPublished),
      });
    }
  });

  productsDocs.forEach((d) => {
    const data = d.data() as BeeProductRecord;
    if (matchesAsset(data.coverImage, asset)) {
      refs.push({
        type: 'product',
        id: d.id,
        label: data.ar?.name || data.en?.name || data.slug || d.id,
        published: Boolean(data.isPublished),
      });
    }
  });

  encDocs.forEach((d) => {
    const data = d.data() as EncyclopediaEntryRecord;
    if (matchesAsset(data.coverImage, asset) || matchesAsset(data.content, asset)) {
      refs.push({
        type: 'encyclopedia',
        id: d.id,
        label: `${data.domain}: ${data.title}`,
        published: Boolean(data.isPublished),
      });
    }
  });

  if (homeSnap.exists()) {
    const home = homeSnap.data() as HomeSettingsRecord;
    if (
      matchesAsset(home.heroImage, asset) ||
      matchesAsset(home.iraqiHoneyImage, asset) ||
      matchesAsset(home.pollinationImage, asset)
    ) {
      refs.push({
        type: 'home',
        id: 'home',
        label: 'Home Page Settings',
        published: true,
      });
    }
  }

  return refs;
}

export async function deleteMediaAssetSafely(
  asset: MediaAssetRecord
): Promise<{ deleted: true } | { deleted: false; references: MediaReference[] }> {
  const references = await findMediaAssetReferences(asset);
  if (references.length > 0) {
    return { deleted: false, references };
  }

  // Delete Firestore metadata first or Storage object first?
  // Delete Storage object first (ignore object-not-found if already removed externally)
  // so we never leave unreferenced Storage bytes if Storage delete fails.
  try {
    await deleteObject(ref(storage, asset.storagePath));
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    if (code !== 'storage/object-not-found') {
      throw err;
    }
  }

  await deleteDoc(doc(db, 'mediaAssets', asset.id));
  return { deleted: true };
}
