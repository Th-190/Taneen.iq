import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  describeStorageError,
  startMediaAssetUpload,
  type UploadMediaHandle,
} from '../../data/storageService';
import type { MediaAssetRecord, MediaAssetVisibility } from '../../types';
import {
  formatBytes,
  ImageValidationError,
  validateAndOptimizeImage,
  type OptimizedImageResult,
} from '../../utils/imageOptimizer';

type QueueStatus = 'ready' | 'uploading' | 'done' | 'error' | 'canceled';

interface QueueItem {
  id: string;
  optimized: OptimizedImageResult;
  displayName: string;
  altText: string;
  visibility: MediaAssetVisibility;
  status: QueueStatus;
  progress: number;
  errorMsg: string;
  bucketMissing: boolean;
  uploadedAsset?: MediaAssetRecord;
}

interface ImageUploaderPanelProps {
  onUploaded?: (asset: MediaAssetRecord) => void;
  defaultVisibility?: MediaAssetVisibility;
  compact?: boolean;
}

export function ImageUploaderPanel({
  onUploaded,
  defaultVisibility = 'public',
  compact = false,
}: ImageUploaderPanelProps) {
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const activeHandlesRef = useRef<Map<string, UploadMediaHandle>>(new Map());
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [visibility, setVisibility] = useState<MediaAssetVisibility>(defaultVisibility);
  const [notice, setNotice] = useState<{ type: 'error' | 'warning' | 'success'; text: string } | null>(
    null
  );
  const [storageNotReady, setStorageNotReady] = useState(false);

  useEffect(() => {
    const handles = activeHandlesRef.current;
    const urls = previewUrlsRef.current;
    return () => {
      handles.forEach((h) => h.cancel());
      handles.clear();
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setPreparing(true);
    setNotice(null);

    const files = Array.from(fileList);
    const added: QueueItem[] = [];
    const errors: string[] = [];

    for (const file of files) {
      try {
        const optimized = await validateAndOptimizeImage(file);
        previewUrlsRef.current.add(optimized.previewUrl);
        added.push({
          id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          optimized,
          displayName: optimized.displayName,
          altText: '',
          visibility,
          status: 'ready',
          progress: 0,
          errorMsg: '',
          bucketMissing: false,
        });
      } catch (err) {
        const msg =
          err instanceof ImageValidationError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Failed to process image.';
        errors.push(`${file.name}: ${msg}`);
      }
    }

    if (added.length > 0) {
      setQueue((prev) => [...added, ...prev]);
    }

    if (errors.length > 0) {
      setNotice({ type: 'error', text: errors.join(' | ') });
    }

    setPreparing(false);
    if (galleryInputRef.current) galleryInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const updateItem = (id: string, patch: Partial<QueueItem>) => {
    setQueue((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeItem = (id: string) => {
    const active = activeHandlesRef.current.get(id);
    if (active) {
      active.cancel();
      activeHandlesRef.current.delete(id);
    }
    setQueue((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.optimized.previewUrl);
        previewUrlsRef.current.delete(target.optimized.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const uploadSingle = async (item: QueueItem) => {
    if (item.status === 'uploading' || item.status === 'done') return;

    updateItem(item.id, {
      status: 'uploading',
      progress: 0,
      errorMsg: '',
      bucketMissing: false,
    });

    let handle: UploadMediaHandle;
    try {
      handle = startMediaAssetUpload({
        optimized: item.optimized,
        displayName: item.displayName,
        altText: item.altText,
        visibility: item.visibility,
        onProgress: (pct) => {
          updateItem(item.id, { progress: pct });
        },
      });
    } catch (err) {
      const info = describeStorageError(err);
      updateItem(item.id, {
        status: 'error',
        errorMsg: info.message,
        bucketMissing: info.bucketMissing,
      });
      if (info.bucketMissing) setStorageNotReady(true);
      return;
    }

    activeHandlesRef.current.set(item.id, handle);

    try {
      const asset = await handle.promise;
      activeHandlesRef.current.delete(item.id);
      updateItem(item.id, {
        status: 'done',
        progress: 100,
        uploadedAsset: asset,
        errorMsg: '',
      });
      setStorageNotReady(false);
      onUploaded?.(asset);
    } catch (err) {
      activeHandlesRef.current.delete(item.id);
      const info = describeStorageError(err);
      if (info.bucketMissing) {
        setStorageNotReady(true);
      }
      updateItem(item.id, {
        status: info.cancelled ? 'canceled' : 'error',
        errorMsg: info.message,
        bucketMissing: info.bucketMissing,
      });
    }
  };

  const cancelSingle = (id: string) => {
    const handle = activeHandlesRef.current.get(id);
    if (handle) {
      handle.cancel();
    }
  };

  const uploadAllPending = async () => {
    const pending = queue.filter(
      (item) => item.status === 'ready' || item.status === 'error' || item.status === 'canceled'
    );
    for (const item of pending) {
      // Sequential queue keeps mobile bandwidth predictable and shows crisp per-file progress.
      await uploadSingle(item);
    }
  };

  const clearCompleted = () => {
    setQueue((prev) => {
      prev
        .filter((i) => i.status === 'done')
        .forEach((i) => {
          URL.revokeObjectURL(i.optimized.previewUrl);
          previewUrlsRef.current.delete(i.optimized.previewUrl);
        });
      return prev.filter((i) => i.status !== 'done');
    });
  };

  const pendingCount = queue.filter(
    (i) => i.status === 'ready' || i.status === 'error' || i.status === 'canceled'
  ).length;
  const doneCount = queue.filter((i) => i.status === 'done').length;
  const isUploadingAny = queue.some((i) => i.status === 'uploading');

  return (
    <div className="border border-[#E5E5E0] bg-[#FAF9F6] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-[#1D1D1D]">
            Upload Images / رفع الصور
          </h4>
          <p className="text-xs text-[#525252]">
            JPG, PNG, WebP · Auto-compressed before upload · Max 5 MB per file
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1D]">
          <span>Visibility:</span>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as MediaAssetVisibility)}
            className="px-2.5 py-1.5 text-xs bg-white border border-[#E5E5E0]"
          >
            <option value="public">Public (Published site)</option>
            <option value="draft">Draft (Admin only)</option>
          </select>
        </label>
      </div>

      {storageNotReady && (
        <div
          role="alert"
          className="border border-amber-400 bg-amber-50 p-3.5 text-xs text-amber-950 space-y-1.5"
        >
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle size={15} className="shrink-0" />
            <span>Firebase Storage is not initialized for this project (HTTP 404)</span>
          </div>
          <p className="leading-relaxed">
            Enable Storage manually in Firebase Console (<strong>Storage → Get started</strong>),
            review the Blaze plan requirement (includes free tier), and deploy{' '}
            <code className="font-mono bg-amber-100 px-1">storage.rules</code> before uploading.
          </p>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className={`text-xs font-semibold p-3 border ${
            notice.type === 'error'
              ? 'bg-red-50 border-red-300 text-red-800'
              : notice.type === 'warning'
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-green-50 border-green-300 text-green-800'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Hidden native inputs: gallery (multiple) and mobile rear camera */}
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => void addFiles(e.target.files)}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="hidden"
        onChange={(e) => void addFiles(e.target.files)}
      />

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={preparing}
          onClick={() => galleryInputRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#1D1D1D] text-white hover:bg-[#333333] disabled:opacity-60"
        >
          <ImagePlus size={15} />
          <span>Choose from Gallery</span>
        </button>

        <button
          type="button"
          disabled={preparing}
          onClick={() => cameraInputRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-white text-[#1D1D1D] border border-[#1D1D1D] hover:bg-[#F3F2ED] disabled:opacity-60"
        >
          <Camera size={15} />
          <span>Take Photo</span>
        </button>

        {pendingCount > 0 && (
          <button
            type="button"
            disabled={isUploadingAny || preparing}
            onClick={() => void uploadAllPending()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#FCBD00] text-[#1D1D1D] hover:bg-[#E5AC00] disabled:opacity-60"
          >
            <Upload size={15} />
            <span>Upload All ({pendingCount})</span>
          </button>
        )}

        {doneCount > 0 && (
          <button
            type="button"
            onClick={clearCompleted}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#525252] border border-[#E5E5E0] bg-white hover:text-[#1D1D1D]"
          >
            Clear Completed ({doneCount})
          </button>
        )}

        {preparing && (
          <span className="inline-flex items-center gap-1.5 text-xs text-[#525252] py-2">
            <Loader2 size={14} className="animate-spin" />
            Validating & optimizing...
          </span>
        )}
      </div>

      {/* Upload Preview Queue */}
      {queue.length > 0 && (
        <div className="space-y-3 pt-1">
          {queue.map((item) => {
            const savedPct =
              item.optimized.originalSizeBytes > 0
                ? Math.max(
                    0,
                    Math.round(
                      (1 - item.optimized.sizeBytes / item.optimized.originalSizeBytes) * 100
                    )
                  )
                : 0;

            return (
              <div
                key={item.id}
                className="border border-[#E5E5E0] bg-white p-3 flex flex-col sm:flex-row gap-3"
              >
                <div className="w-full sm:w-24 h-28 sm:h-24 bg-[#F3F2ED] border border-[#E5E5E0] shrink-0 overflow-hidden">
                  <img
                    src={item.optimized.previewUrl}
                    alt={item.displayName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className={`grid gap-2 ${compact ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
                    <input
                      type="text"
                      maxLength={150}
                      disabled={item.status === 'uploading' || item.status === 'done'}
                      value={item.displayName}
                      onChange={(e) => updateItem(item.id, { displayName: e.target.value })}
                      placeholder="Image Name"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5E5E0] disabled:bg-[#FAF9F6]"
                    />
                    <input
                      type="text"
                      maxLength={250}
                      disabled={item.status === 'uploading' || item.status === 'done'}
                      value={item.altText}
                      onChange={(e) => updateItem(item.id, { altText: e.target.value })}
                      placeholder="Alt Text (for accessibility & SEO)"
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E5E5E0] disabled:bg-[#FAF9F6]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#525252] tabular-nums">
                    <span>{item.optimized.fileName}</span>
                    <span>
                      {item.optimized.width}×{item.optimized.height}
                    </span>
                    <span>
                      {item.optimized.compressed
                        ? `${formatBytes(item.optimized.originalSizeBytes)} → ${formatBytes(item.optimized.sizeBytes)} (-${savedPct}%)`
                        : formatBytes(item.optimized.sizeBytes)}
                    </span>
                    <span className="uppercase font-semibold">{item.visibility}</span>
                  </div>

                  {item.status === 'uploading' && (
                    <div className="space-y-1">
                      <div className="w-full h-2 bg-[#E5E5E0] overflow-hidden">
                        <div
                          className="h-full bg-[#FCBD00] transition-all duration-150"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <div className="text-[11px] font-semibold text-[#1D1D1D] tabular-nums">
                        Uploading... {item.progress}%
                      </div>
                    </div>
                  )}

                  {item.status === 'done' && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-800">
                      <CheckCircle2 size={14} />
                      <span>Uploaded to Media Library</span>
                    </div>
                  )}

                  {(item.status === 'error' || item.status === 'canceled') && item.errorMsg && (
                    <div className="text-xs font-semibold text-red-700 leading-relaxed">
                      {item.errorMsg}
                    </div>
                  )}
                </div>

                <div className="flex sm:flex-col items-center justify-end gap-1.5 shrink-0">
                  {item.status === 'ready' && (
                    <button
                      type="button"
                      onClick={() => void uploadSingle(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-[#FCBD00] text-[#1D1D1D] hover:bg-[#E5AC00]"
                      title="Upload"
                    >
                      <Upload size={13} />
                      <span>Upload</span>
                    </button>
                  )}

                  {item.status === 'uploading' && (
                    <button
                      type="button"
                      onClick={() => cancelSingle(item.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-white text-[#1D1D1D] border border-[#1D1D1D] hover:bg-[#F3F2ED]"
                      title="Cancel upload"
                    >
                      <X size={13} />
                      <span>Cancel</span>
                    </button>
                  )}

                  {(item.status === 'error' || item.status === 'canceled') && (
                    <button
                      type="button"
                      onClick={() => void uploadSingle(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold bg-[#1D1D1D] text-white hover:bg-[#333333]"
                      title="Retry upload"
                    >
                      <RotateCcw size={13} />
                      <span>Retry</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 text-[#525252] hover:text-red-700 border border-[#E5E5E0] bg-white"
                    aria-label="Remove from queue"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
