import { useEffect, useMemo, useState } from 'react';
import { Check, Search, Upload, X } from 'lucide-react';
import { OperationType, reportFirestoreError } from '../../firebase';
import { fetchMediaAssetsAdmin } from '../../data/storageService';
import type { MediaAssetRecord } from '../../types';
import { formatBytes } from '../../utils/imageOptimizer';
import { ImageUploaderPanel } from './ImageUploaderPanel';

interface MediaAssetPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAssetRecord) => void;
  title?: string;
}

export function MediaAssetPickerModal({
  open,
  onClose,
  onSelect,
  title = 'Select Image from Media Library',
}: MediaAssetPickerModalProps) {
  const [assets, setAssets] = useState<MediaAssetRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'library' | 'upload'>('library');

  const loadAssets = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const list = await fetchMediaAssetsAdmin(100);
      setAssets(list.filter((a) => a.visibility === 'public'));
    } catch (err) {
      setErrorMsg(reportFirestoreError(err, OperationType.LIST, 'mediaAssets'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    void loadAssets();
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.fileName.toLowerCase().includes(q) ||
        a.altText.toLowerCase().includes(q)
    );
  }, [assets, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-white border border-[#1D1D1D] w-full max-w-4xl max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E5E5E0] bg-[#FAF9F6]">
          <h3 className="text-base font-bold text-[#1D1D1D]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 border border-[#E5E5E0] bg-white hover:bg-[#F3F2ED]"
            aria-label="Close picker"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-[#E5E5E0]">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('library')}
              className={`px-3 py-1.5 text-xs font-bold border ${
                tab === 'library'
                  ? 'bg-[#1D1D1D] text-white border-[#1D1D1D]'
                  : 'bg-white text-[#525252] border-[#E5E5E0]'
              }`}
            >
              Public Images ({assets.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('upload')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border ${
                tab === 'upload'
                  ? 'bg-[#FCBD00] text-[#1D1D1D] border-[#FCBD00]'
                  : 'bg-white text-[#525252] border-[#E5E5E0]'
              }`}
            >
              <Upload size={13} />
              Upload New
            </button>
          </div>

          {tab === 'library' && (
            <div className="relative flex-1 max-w-xs">
              <Search
                size={14}
                className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[#525252]"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search images..."
                className="w-full ps-8 pe-3 py-1.5 text-xs border border-[#E5E5E0]"
              />
            </div>
          )}
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {tab === 'upload' ? (
            <ImageUploaderPanel
              compact
              defaultVisibility="public"
              onUploaded={(asset) => {
                setAssets((prev) => [asset, ...prev]);
                onSelect(asset);
                onClose();
              }}
            />
          ) : loading ? (
            <p className="text-sm text-[#525252]">Loading images...</p>
          ) : errorMsg ? (
            <div className="text-xs font-semibold p-3 border bg-red-50 border-red-300 text-red-800">
              {errorMsg}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-10 space-y-3 border border-dashed border-[#D4D4CE] bg-[#FAF9F6]">
              <p className="text-sm text-[#525252]">
                {assets.length === 0
                  ? 'No uploaded public images found yet.'
                  : 'No images match your search.'}
              </p>
              <button
                type="button"
                onClick={() => setTab('upload')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#FCBD00] text-[#1D1D1D]"
              >
                <Upload size={14} /> Upload Image
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filtered.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onSelect(asset);
                    onClose();
                  }}
                  className="group text-start border border-[#E5E5E0] hover:border-[#1D1D1D] bg-white overflow-hidden transition-colors"
                >
                  <div className="aspect-square bg-[#F3F2ED] overflow-hidden relative">
                    <img
                      src={asset.url}
                      alt={asset.altText || asset.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute top-2 end-2 w-6 h-6 bg-[#FCBD00] text-[#1D1D1D] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Check size={14} />
                    </span>
                  </div>
                  <div className="p-2.5 space-y-0.5">
                    <div className="text-xs font-bold text-[#1D1D1D] truncate">
                      {asset.name}
                    </div>
                    <div className="text-[11px] text-[#525252] tabular-nums">
                      {asset.width}×{asset.height} · {formatBytes(asset.sizeBytes)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
