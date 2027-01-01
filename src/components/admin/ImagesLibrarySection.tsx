import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Eye,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { OperationType, reportFirestoreError } from '../../firebase';
import {
  deleteMediaAssetSafely,
  describeStorageError,
  fetchMediaAssetsAdmin,
  getDraftMediaObjectUrl,
  updateMediaAssetMeta,
  type MediaReference,
} from '../../data/storageService';
import type { MediaAssetRecord } from '../../types';
import { formatBytes } from '../../utils/imageOptimizer';
import { ImageUploaderPanel } from './ImageUploaderPanel';

function AssetImage({
  asset,
  className,
  loading,
}: {
  asset: MediaAssetRecord;
  className: string;
  loading?: 'lazy' | 'eager';
}) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (asset.visibility !== 'draft') {
      setObjectUrl(null);
      setFailed(false);
      return;
    }
    let active = true;
    let createdUrl: string | null = null;
    setFailed(false);

    getDraftMediaObjectUrl(asset.storagePath)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setObjectUrl(url);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [asset.visibility, asset.storagePath]);

  const src = asset.visibility === 'draft' ? objectUrl : asset.url;
  if (failed) {
    return (
      <div className="w-full h-full flex items-center justify-center text-[11px] text-[#525252] p-3 text-center">
        Draft preview unavailable
      </div>
    );
  }
  if (!src) {
    return (
      <div className="w-full h-full flex items-center justify-center text-[11px] text-[#525252] p-3">
        Loading preview...
      </div>
    );
  }
  return <img src={src} alt={asset.altText || asset.name} className={className} loading={loading} />;
}

function formatTimestamp(ts: MediaAssetRecord['createdAt']): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  try {
    return ts.toDate().toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    });
  } catch {
    return '—';
  }
}

export function ImagesLibrarySection() {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAssetRecord | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAlt, setEditAlt] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [blockedRefs, setBlockedRefs] = useState<{
    assetName: string;
    refs: MediaReference[];
  } | null>(null);

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    setLoading(true);
    try {
      const list = await fetchMediaAssetsAdmin(100);
      setAssets(list);
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'mediaAssets'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.fileName.toLowerCase().includes(q) ||
        a.altText.toLowerCase().includes(q)
    );
  }, [assets, search]);

  const handleCopyUrl = async (asset: MediaAssetRecord) => {
    if (asset.visibility === 'draft' && !asset.url) {
      showStatus('error', 'Draft images are private and do not have a public shareable URL.');
      return;
    }
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === asset.id ? null : current));
      }, 1800);
    } catch {
      showStatus('error', 'Could not copy URL automatically. Open preview to copy manually.');
    }
  };

  const startEdit = (asset: MediaAssetRecord) => {
    setEditingId(asset.id);
    setEditName(asset.name);
    setEditAlt(asset.altText || '');
    setStatusMsg('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditAlt('');
  };

  const saveMeta = async (assetId: string) => {
    if (!editName.trim()) {
      showStatus('error', 'Image name cannot be empty.');
      return;
    }
    setSavingMeta(true);
    try {
      await updateMediaAssetMeta(assetId, { name: editName, altText: editAlt });
      setAssets((prev) =>
        prev.map((a) =>
          a.id === assetId
            ? { ...a, name: editName.trim().slice(0, 150), altText: editAlt.trim().slice(0, 250) }
            : a
        )
      );
      if (previewAsset?.id === assetId) {
        setPreviewAsset((curr) =>
          curr
            ? { ...curr, name: editName.trim().slice(0, 150), altText: editAlt.trim().slice(0, 250) }
            : null
        );
      }
      cancelEdit();
      showStatus('success', 'Image details updated.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.UPDATE, `mediaAssets/${assetId}`));
    } finally {
      setSavingMeta(false);
    }
  };

  const handleDelete = async (asset: MediaAssetRecord) => {
    if (!window.confirm(`Delete image "${asset.name}" permanently? This checks for active content references first.`)) {
      return;
    }
    setDeletingId(asset.id);
    setBlockedRefs(null);
    setStatusMsg('');
    try {
      const result = await deleteMediaAssetSafely(asset);
      if (!result.deleted) {
        setBlockedRefs({ assetName: asset.name, refs: result.references });
        showStatus(
          'error',
          `Cannot delete "${asset.name}" because it is referenced by ${result.references.length} content item(s).`
        );
        return;
      }
      setAssets((prev) => prev.filter((a) => a.id !== asset.id));
      if (previewAsset?.id === asset.id) setPreviewAsset(null);
      showStatus('success', `Deleted "${asset.name}".`);
    } catch (err) {
      const info = describeStorageError(err);
      showStatus('error', info.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <ImageUploaderPanel
        onUploaded={(asset) => {
          setAssets((prev) => [asset, ...prev]);
          showStatus('success', `Uploaded "${asset.name}" successfully.`);
        }}
      />

      {statusMsg && (
        <div
          role="status"
          className={`text-xs font-semibold p-3 border ${
            statusType === 'error'
              ? 'bg-red-50 border-red-300 text-red-800'
              : 'bg-green-50 border-green-300 text-green-800'
          }`}
        >
          {statusMsg}
        </div>
      )}

      {blockedRefs && (
        <div className="border border-amber-400 bg-amber-50 p-4 text-xs text-amber-950 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold">
              Referenced content blocking deletion of &ldquo;{blockedRefs.assetName}&rdquo;:
            </span>
            <button
              type="button"
              onClick={() => setBlockedRefs(null)}
              className="p-0.5 hover:bg-amber-100"
              aria-label="Dismiss reference list"
            >
              <X size={14} />
            </button>
          </div>
          <ul className="list-disc ps-5 space-y-1">
            {blockedRefs.refs.map((r) => (
              <li key={`${r.type}-${r.id}`}>
                <span className="uppercase font-semibold">{r.type}</span>: {r.label} (
                {r.published ? 'Published' : 'Draft'})
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Search & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-base font-bold text-[#1D1D1D]">
          Uploaded Images ({filtered.length} / {assets.length})
        </h3>
        <div className="relative w-full sm:w-72">
          <Search
            size={15}
            className="absolute start-3 top-1/2 -translate-y-1/2 text-[#525252]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, file, or alt text..."
            className="w-full ps-9 pe-3 py-2 text-xs bg-white border border-[#E5E5E0]"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#525252]">Loading images...</p>
      ) : filtered.length === 0 ? (
        <div className="border border-dashed border-[#D4D4CE] bg-[#FAF9F6] p-8 text-center text-sm text-[#525252]">
          {assets.length === 0
            ? 'No images uploaded yet. Once Firebase Storage is enabled, images uploaded above will appear here.'
            : 'No images match your search query.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((asset) => {
            const isEditing = editingId === asset.id;
            const isDeleting = deletingId === asset.id;

            return (
              <div
                key={asset.id}
                className="border border-[#E5E5E0] bg-white flex flex-col overflow-hidden"
              >
                <div className="aspect-video bg-[#F3F2ED] relative overflow-hidden border-b border-[#E5E5E0]">
                  <AssetImage
                    asset={asset}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute top-2 start-2 px-2 py-0.5 text-[10px] font-bold uppercase bg-[#1D1D1D] text-white">
                    {asset.visibility}
                  </span>
                </div>

                <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        maxLength={150}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Image name"
                        className="w-full px-2.5 py-1.5 text-xs border border-[#E5E5E0]"
                      />
                      <input
                        type="text"
                        maxLength={250}
                        value={editAlt}
                        onChange={(e) => setEditAlt(e.target.value)}
                        placeholder="Alt text"
                        className="w-full px-2.5 py-1.5 text-xs border border-[#E5E5E0]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={savingMeta}
                          onClick={() => void saveMeta(asset.id)}
                          className="px-3 py-1 text-xs font-bold bg-[#FCBD00] text-[#1D1D1D] disabled:opacity-60"
                        >
                          {savingMeta ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="px-3 py-1 text-xs font-semibold border border-[#E5E5E0]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-[#1D1D1D] truncate" title={asset.name}>
                        {asset.name}
                      </div>
                      <div className="text-xs text-[#525252] truncate" title={asset.altText || 'No alt text'}>
                        Alt: {asset.altText || '—'}
                      </div>
                      <div className="text-[11px] text-[#525252] tabular-nums">
                        {formatBytes(asset.sizeBytes)} · {asset.width}×{asset.height} ·{' '}
                        {formatTimestamp(asset.createdAt)}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[#E5E5E0]">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewAsset(asset)}
                        className="p-1.5 border border-[#E5E5E0] hover:bg-[#FAF9F6] text-[#1D1D1D]"
                        title="Preview"
                        aria-label="Preview image"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        disabled={asset.visibility === 'draft' && !asset.url}
                        onClick={() => void handleCopyUrl(asset)}
                        className="p-1.5 border border-[#E5E5E0] hover:bg-[#FAF9F6] text-[#1D1D1D] disabled:opacity-40 disabled:cursor-not-allowed"
                        title={asset.visibility === 'draft' && !asset.url ? 'Private draft (no public URL)' : 'Copy URL'}
                        aria-label="Copy image URL"
                      >
                        {copiedId === asset.id ? (
                          <Check size={14} className="text-green-700" />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(asset)}
                        className="p-1.5 border border-[#E5E5E0] hover:bg-[#FAF9F6] text-[#1D1D1D]"
                        title="Edit name & alt text"
                        aria-label="Edit image details"
                      >
                        <Edit3 size={14} />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => void handleDelete(asset)}
                      className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold border border-[#E5E5E0] text-[#525252] hover:text-red-700 hover:border-red-300 disabled:opacity-50"
                      title="Delete (verifies not in use)"
                    >
                      <Trash2 size={13} />
                      <span>{isDeleting ? 'Checking...' : 'Delete'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Preview Modal */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewAsset.name}
        >
          <div className="bg-white border border-[#1D1D1D] max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E5E0] bg-[#FAF9F6]">
              <span className="text-sm font-bold text-[#1D1D1D] truncate">
                {previewAsset.name}
              </span>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="p-1 border border-[#E5E5E0] bg-white hover:bg-[#F3F2ED]"
                aria-label="Close preview"
              >
                <X size={16} />
              </button>
            </div>
            <div className="bg-[#1D1D1D] flex items-center justify-center max-h-[60vh] overflow-hidden">
              <AssetImage
                asset={previewAsset}
                className="max-h-[60vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 space-y-2 text-xs">
              <div className="grid sm:grid-cols-2 gap-2 text-[#525252]">
                <div>
                  <strong className="text-[#1D1D1D]">File:</strong> {previewAsset.fileName}
                </div>
                <div className="tabular-nums">
                  <strong className="text-[#1D1D1D]">Size:</strong>{' '}
                  {formatBytes(previewAsset.sizeBytes)} ({previewAsset.width}×{previewAsset.height})
                </div>
                <div>
                  <strong className="text-[#1D1D1D]">Uploaded:</strong>{' '}
                  {formatTimestamp(previewAsset.createdAt)}
                </div>
                <div>
                  <strong className="text-[#1D1D1D]">Visibility:</strong>{' '}
                  {previewAsset.visibility.toUpperCase()}
                </div>
              </div>
              <div className="text-[#525252]">
                <strong className="text-[#1D1D1D]">Alt Text:</strong>{' '}
                {previewAsset.altText || '—'}
              </div>
              <div className="flex gap-2 pt-1">
                {previewAsset.visibility === 'draft' && !previewAsset.url ? (
                  <p className="text-xs text-[#525252]">
                    Private draft image — served via authenticated session only (no public download URL).
                  </p>
                ) : (
                  <>
                    <input
                      type="text"
                      readOnly
                      value={previewAsset.url}
                      dir="ltr"
                      className="flex-1 px-2.5 py-1.5 text-xs bg-[#FAF9F6] border border-[#E5E5E0]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopyUrl(previewAsset)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#FCBD00] text-[#1D1D1D]"
                    >
                      {copiedId === previewAsset.id ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedId === previewAsset.id ? 'Copied' : 'Copy'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
