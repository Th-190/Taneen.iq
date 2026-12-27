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
} from 'firebase/firestore';
import {
  deleteObject,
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
          const url = await getDownloadURL(task.snapshot.ref);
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

function matchesAsset(value: string | undefined, asset: MediaAssetRecord): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed === asset.url) return true;
  if (asset.storagePath && trimmed.includes(encodeURIComponent(asset.storagePath))) return true;
  if (asset.fileName && trimmed.includes(asset.fileName)) return true;
  return false;
}

export async function findMediaAssetReferences(asset: MediaAssetRecord): Promise<MediaReference[]> {
  const refs: MediaReference[] = [];

  const [articlesSnap, videosSnap, productsSnap, encSnap, homeSnap] = await Promise.all([
    getDocs(query(collection(db, 'articles'), limit(100))),
    getDocs(query(collection(db, 'videos'), limit(100))),
    getDocs(query(collection(db, 'products'), limit(50))),
    getDocs(query(collection(db, 'encyclopediaEntries'), limit(120))),
    getDoc(doc(db, 'siteSettings', 'home')),
  ]);

  articlesSnap.forEach((d) => {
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

  videosSnap.forEach((d) => {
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

  productsSnap.forEach((d) => {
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

  encSnap.forEach((d) => {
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
