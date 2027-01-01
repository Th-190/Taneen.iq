import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Edit3, Image as ImageIcon, Search, Trash2 } from 'lucide-react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { ImagesLibrarySection } from '../../components/admin/ImagesLibrarySection';
import { MediaAssetPickerModal } from '../../components/admin/MediaAssetPickerModal';
import { OperationType, db, reportFirestoreError } from '../../firebase';
import { TANEEN_IMAGES } from '../../data/assets';
import {
  DEFAULT_HOME_SECTION_ORDER,
  SYSTEM_CATEGORIES,
  normalizeSectionOrder,
  type HomeSectionKey,
} from '../../data/categories';
import {
  deleteDocByPath,
  extractYouTubeEmbedUrl,
  fetchAllMediaAdmin,
  fetchCategories,
  fetchContactMessagesAdmin,
  fetchHomeSettings,
  makeSafeId,
  markMessageReviewed,
  saveHomeSettings,
} from '../../data/firestoreService';
import { UI_DICT } from '../../i18n/translations';
import type {
  CategoryRecord,
  ContactMessageRecord,
  Locale,
  MediaItemRecord,
  MediaType,
} from '../../types';

const SECTION_LABELS: Record<HomeSectionKey, string> = {
  hero: 'Hero Banner',
  about: 'About TANEEN',
  'bee-world': 'Explore Bee World',
  products: 'Bee Products',
  'iraqi-honey': 'Iraqi Honey Spotlight',
  pollination: 'Pollination & Beekeepers',
  articles: 'Latest Articles',
  media: 'Media Library',
};

function formatTimestamp(ts: MediaItemRecord['createdAt']): string {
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

function scrollFormIntoViewOnMobile(el: HTMLElement | null) {
  if (!el || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
  if (!window.matchMedia('(max-width: 1023px)').matches) return;
  if (typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function StatusBanner({ type, message }: { type: 'success' | 'error'; message: string }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={`text-xs font-semibold p-3 border break-words ${
        type === 'error'
          ? 'bg-red-50 border-red-300 text-red-800'
          : 'bg-green-50 border-green-300 text-green-800'
      }`}
    >
      {message}
    </div>
  );
}

export function MediaAdminTab() {
  const [items, setItems] = useState<MediaItemRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCreatedAt, setEditingCreatedAt] = useState<MediaItemRecord['createdAt']>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('media');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState<string>(TANEEN_IMAGES.zagrosApiary);
  const [mediaType, setMediaType] = useState<MediaType>('video');
  const [language, setLanguage] = useState<Locale | 'all'>('ar');
  const [isPublished, setIsPublished] = useState(true);
  const [subTab, setSubTab] = useState<'images' | 'videos'>('images');
  const [thumbPickerOpen, setThumbPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');
  const formRef = useRef<HTMLFormElement>(null);

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [media, cats] = await Promise.all([fetchAllMediaAdmin(), fetchCategories()]);
      setItems(media);
      setCategories(cats);
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'videos'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const getCategoryLabel = (id: string): string => {
    const found = categories.find((c) => c.id === id);
    if (found) return found.nameEn || found.nameAr || id;
    const system = SYSTEM_CATEGORIES.find((s) => s.id === id);
    if (system) return system.label.en;
    if (id === 'media') return 'Media (default)';
    return id;
  };

  const categoryOptions = useMemo(() => {
    const options: { value: string; label: string }[] = [];
    const seen = new Set<string>();
    const add = (value: string, label: string) => {
      if (!value || seen.has(value)) return;
      seen.add(value);
      options.push({ value, label });
    };
    categories.forEach((c) => {
      add(c.id, `${c.nameEn}${c.nameAr ? ` (${c.nameAr})` : ''}`);
    });
    SYSTEM_CATEGORIES.forEach((s) => {
      add(s.id, `${s.label.en} (${s.label.ar})`);
    });
    add('media', 'Media (default)');
    if (categoryId) add(categoryId, categoryId);
    return options;
  }, [categories, categoryId]);

  const resetForm = () => {
    setEditingId(null);
    setEditingCreatedAt(null);
    setTitle('');
    setDescription('');
    setCategoryId('media');
    setYoutubeUrl('');
    setThumbnailUrl(TANEEN_IMAGES.zagrosApiary);
    setMediaType('video');
    setLanguage('ar');
    setIsPublished(true);
  };

  const startEdit = (item: MediaItemRecord) => {
    setEditingId(item.id);
    setEditingCreatedAt(item.createdAt);
    setTitle(item.title || '');
    setDescription(item.description || '');
    setCategoryId(item.categoryId || 'media');
    setYoutubeUrl(item.youtubeUrl || '');
    setThumbnailUrl(item.thumbnailUrl || '');
    setMediaType(item.mediaType || 'video');
    setLanguage(item.language || 'ar');
    setIsPublished(Boolean(item.isPublished));
    setStatusMsg('');
    scrollFormIntoViewOnMobile(formRef.current);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');

    const cleanTitle = title.trim();
    if (cleanTitle.length < 2 || cleanTitle.length > 200) {
      showStatus('error', 'Video title must be between 2 and 200 characters.');
      return;
    }

    const cleanDescription = description.trim();
    if (cleanDescription.length > 1000) {
      showStatus('error', 'Description must be 1000 characters or fewer.');
      return;
    }

    const cleanCategoryId = categoryId.trim();
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanCategoryId)) {
      showStatus('error', 'Please select a valid category.');
      return;
    }

    const isUpdate = Boolean(editingId);
    const cleanYt = youtubeUrl.trim();
    if (cleanYt.length > 500) {
      showStatus('error', 'YouTube URL must be 500 characters or fewer.');
      return;
    }
    if (!cleanYt) {
      // firestore.rules allows an empty youtubeUrl (e.g. legacy drafts); only
      // creation requires a playable link. Non-empty values are always validated.
      if (!isUpdate) {
        showStatus('error', 'A valid https:// YouTube URL is required when adding a video.');
        return;
      }
    } else if (
      /\s/.test(cleanYt) ||
      !cleanYt.startsWith('https://') ||
      !extractYouTubeEmbedUrl(cleanYt)
    ) {
      showStatus(
        'error',
        'Invalid YouTube URL. Please enter a valid https://youtube.com/watch?v=..., https://youtu.be/..., https://youtube.com/shorts/..., or https://youtube.com/embed/... link.'
      );
      return;
    }

    const cleanThumb = thumbnailUrl.trim();
    if (cleanThumb.length > 500) {
      showStatus('error', 'Thumbnail URL must be 500 characters or fewer.');
      return;
    }
    if (cleanThumb) {
      if (cleanThumb.startsWith('/src/assets/')) {
        if (/\s/.test(cleanThumb) || cleanThumb.includes('..')) {
          showStatus('error', 'Thumbnail path must not contain spaces or "..".');
          return;
        }
      } else {
        if (!cleanThumb.startsWith('https://')) {
          showStatus('error', 'Thumbnail URL must begin with https:// or /src/assets/.');
          return;
        }
        if (/\s/.test(cleanThumb)) {
          showStatus('error', 'Thumbnail URL must not contain spaces.');
          return;
        }
        try {
          const parsedThumb = new URL(cleanThumb);
          // Browsers percent-encode spaces in hostnames instead of throwing,
          // so require a real dotted hostname to catch malformed URLs.
          if (
            parsedThumb.protocol !== 'https:' ||
            !parsedThumb.hostname.includes('.') ||
            !/^[a-z0-9.-]+$/i.test(parsedThumb.hostname)
          ) {
            throw new Error('invalid host');
          }
        } catch {
          showStatus('error', 'Thumbnail URL must be a valid https:// URL or /src/assets/ path.');
          return;
        }
      }
    }

    const targetId = editingId || makeSafeId('vid');
    const payload = {
      title: cleanTitle,
      description: cleanDescription,
      categoryId: cleanCategoryId,
      language,
      mediaType,
      youtubeUrl: cleanYt,
      thumbnailUrl: cleanThumb,
      isPublished,
    };

    setSaving(true);
    try {
      if (isUpdate && editingId) {
        // Strictly matches videos update affectedKeys().hasOnly(...) in firestore.rules.
        // Never send createdAt; it is immutable.
        await updateDoc(doc(db, 'videos', editingId), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'videos', targetId), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      resetForm();
      await load();
      showStatus(
        'success',
        isUpdate ? 'Media item updated successfully.' : 'Media item saved successfully.'
      );
    } catch (err) {
      showStatus(
        'error',
        reportFirestoreError(
          err,
          isUpdate ? OperationType.UPDATE : OperationType.CREATE,
          `videos/${targetId}`
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: MediaItemRecord) => {
    const confirmed = window.confirm(
      `Delete media item "${item.title}" permanently? This action cannot be undone.`
    );
    if (!confirmed) return;

    setStatusMsg('');
    setDeletingId(item.id);
    try {
      await deleteDocByPath('videos', item.id);
      if (editingId === item.id) resetForm();
      await load();
      showStatus('success', 'Media item deleted.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.DELETE, `videos/${item.id}`));
    } finally {
      setDeletingId(null);
    }
  };

  const thumbPreview =
    thumbnailUrl.trim().startsWith('https://') || thumbnailUrl.trim().startsWith('/src/assets/');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-[#E5E5E0] pb-3">
        <button
          type="button"
          onClick={() => setSubTab('images')}
          className={`px-4 py-2 text-xs font-bold border ${
            subTab === 'images'
              ? 'bg-[#FCBD00] text-[#1D1D1D] border-[#FCBD00]'
              : 'bg-white text-[#525252] border-[#E5E5E0]'
          }`}
        >
          Images Library
        </button>
        <button
          type="button"
          onClick={() => setSubTab('videos')}
          className={`px-4 py-2 text-xs font-bold border ${
            subTab === 'videos'
              ? 'bg-[#FCBD00] text-[#1D1D1D] border-[#FCBD00]'
              : 'bg-white text-[#525252] border-[#E5E5E0]'
          }`}
        >
          YouTube Videos ({items.length})
        </button>
      </div>

      {subTab === 'images' ? (
        <ImagesLibrarySection />
      ) : (
        <div className="space-y-4">
          <StatusBanner type={statusType} message={statusMsg} />

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="order-1 lg:order-2 lg:col-span-6 border border-[#E5E5E0] bg-[#FAF9F6] p-4 sm:p-6 space-y-4 scroll-mt-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E5E0] pb-3">
                <div>
                  <h3 className="text-base font-bold text-[#1D1D1D]">
                    {editingId ? 'Edit YouTube Media Item' : 'Add YouTube Media Item'}
                  </h3>
                  {editingId && (
                    <p className="text-[11px] text-[#525252] tabular-nums mt-1">
                      Created: {formatTimestamp(editingCreatedAt)} (preserved on save)
                    </p>
                  )}
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="px-3 py-1.5 text-xs font-semibold border border-[#E5E5E0] bg-white text-[#525252] hover:text-[#1D1D1D] disabled:opacity-60"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <label className="block space-y-1" htmlFor="video-title">
                <span className="text-xs font-semibold text-[#1D1D1D]">Video Title *</span>
                <input
                  id="video-title"
                  type="text"
                  required
                  aria-required="true"
                  maxLength={200}
                  placeholder="Video title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                />
              </label>

              <label className="block space-y-1" htmlFor="video-description">
                <span className="text-xs font-semibold text-[#1D1D1D]">Description</span>
                <textarea
                  id="video-description"
                  rows={3}
                  maxLength={1000}
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                />
              </label>

              <label className="block space-y-1" htmlFor="video-youtube-url">
                <span className="text-xs font-semibold text-[#1D1D1D]">
                  YouTube URL (https://){editingId ? '' : ' *'}
                </span>
                <input
                  id="video-youtube-url"
                  type="url"
                  required={!editingId}
                  aria-required={!editingId}
                  maxLength={500}
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                  dir="ltr"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                />
                <span className="block text-[11px] text-[#525252] leading-relaxed">
                  Supported: youtube.com/watch, youtu.be, youtube.com/shorts, youtube.com/embed.
                  {editingId ? ' Leave empty to save without a link.' : ''}
                </span>
              </label>

              <div className="space-y-1.5">
                <label className="block space-y-1" htmlFor="video-thumbnail-url">
                  <span className="text-xs font-semibold text-[#1D1D1D]">
                    Thumbnail URL <span className="font-normal text-[#525252]">(https:// or /src/assets/)</span>
                  </span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="video-thumbnail-url"
                    type="text"
                    maxLength={500}
                    placeholder="Thumbnail URL"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setThumbPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#1D1D1D] text-white shrink-0 hover:bg-[#333333]"
                    aria-label="Select thumbnail from image library"
                  >
                    <ImageIcon size={14} />
                    <span>Library</span>
                  </button>
                </div>
                {thumbPreview && (
                  <div className="w-40 max-w-full aspect-video border border-[#E5E5E0] bg-white overflow-hidden">
                    <img
                      src={thumbnailUrl.trim()}
                      alt="Thumbnail preview"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block space-y-1" htmlFor="video-category">
                  <span className="text-xs font-semibold text-[#1D1D1D]">Category</span>
                  <select
                    id="video-category"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                  >
                    {categoryOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1" htmlFor="video-media-type">
                  <span className="text-xs font-semibold text-[#1D1D1D]">Media Type</span>
                  <select
                    id="video-media-type"
                    value={mediaType}
                    onChange={(e) => setMediaType(e.target.value as MediaType)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                  >
                    <option value="video">Video</option>
                    <option value="reel">Reel</option>
                    <option value="interview">Interview</option>
                    <option value="infographic">Infographic</option>
                  </select>
                </label>
                <label className="block space-y-1" htmlFor="video-language">
                  <span className="text-xs font-semibold text-[#1D1D1D]">Language</span>
                  <select
                    id="video-language"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Locale | 'all')}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                  >
                    <option value="ar">Arabic (AR)</option>
                    <option value="ku">Kurdish (KU)</option>
                    <option value="en">English (EN)</option>
                    <option value="all">All languages</option>
                  </select>
                </label>
              </div>

              <label className="flex items-start gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  {editingId ? 'Published' : 'Publish immediately'}{' '}
                  <span className="font-normal text-[#525252]">(visible on the public Library page)</span>
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold hover:bg-[#E5AC00] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Video'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="px-5 py-2.5 border border-[#E5E5E0] bg-white text-sm font-semibold text-[#525252] hover:text-[#1D1D1D] disabled:opacity-60"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="order-2 lg:order-1 lg:col-span-6 border border-[#E5E5E0] bg-white">
              {loading ? (
                <p className="p-5 text-sm text-[#525252]" role="status">
                  Loading media items...
                </p>
              ) : items.length === 0 ? (
                <p className="p-5 text-sm text-[#525252]">
                  No media items added yet. Use the form to add the first YouTube video.
                </p>
              ) : (
                <ul className="divide-y divide-[#E5E5E0]">
                  {items.map((v) => {
                    const isEditing = editingId === v.id;
                    const isDeleting = deletingId === v.id;
                    return (
                      <li
                        key={v.id}
                        className={`p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                          isEditing ? 'bg-[#FFF8E1]' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#1D1D1D] break-words">
                            {v.title}
                          </div>
                          <div className="text-xs text-[#525252] break-words">
                            {v.mediaType} · {v.language.toUpperCase()} ·{' '}
                            {v.isPublished ? 'Published' : 'Draft'}
                          </div>
                          <div className="text-xs text-[#525252] break-words">
                            Category: {getCategoryLabel(v.categoryId)}
                          </div>
                          {v.description && (
                            <p className="text-xs text-[#525252] mt-1 leading-relaxed break-words line-clamp-2">
                              {v.description}
                            </p>
                          )}
                          {v.youtubeUrl && (
                            <div
                              className="text-[11px] text-[#525252] break-all mt-0.5 line-clamp-1"
                              dir="ltr"
                            >
                              {v.youtubeUrl}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(v)}
                            disabled={saving}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E5E5E0] bg-white text-[#1D1D1D] hover:bg-[#FAF9F6] disabled:opacity-50"
                            aria-label={`Edit media item ${v.title}`}
                          >
                            <Edit3 size={14} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(v)}
                            disabled={isDeleting}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E5E5E0] bg-white text-[#525252] hover:text-red-700 hover:border-red-300 disabled:opacity-50"
                            aria-label={`Delete media item ${v.title}`}
                          >
                            <Trash2 size={14} />
                            <span>{isDeleting ? 'Deleting...' : 'Delete'}</span>
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <MediaAssetPickerModal
            open={thumbPickerOpen}
            onClose={() => setThumbPickerOpen(false)}
            title="Select Video Thumbnail"
            onSelect={(asset) => setThumbnailUrl(asset.url)}
          />
        </div>
      )}
    </div>
  );
}

export function HomeSettingsTab() {
  const [heroTitleAr, setHeroTitleAr] = useState(UI_DICT.ar.hero.title);
  const [heroTitleKu, setHeroTitleKu] = useState(UI_DICT.ku.hero.title);
  const [heroTitleEn, setHeroTitleEn] = useState(UI_DICT.en.hero.title);
  const [heroSubtitleAr, setHeroSubtitleAr] = useState(UI_DICT.ar.hero.subtitle);
  const [heroSubtitleKu, setHeroSubtitleKu] = useState(UI_DICT.ku.hero.subtitle);
  const [heroSubtitleEn, setHeroSubtitleEn] = useState(UI_DICT.en.hero.subtitle);
  const [heroImage, setHeroImage] = useState<string>(TANEEN_IMAGES.heroBee);
  const [iraqiHoneyImage, setIraqiHoneyImage] = useState<string>(TANEEN_IMAGES.zagrosApiary);
  const [pollinationImage, setPollinationImage] = useState<string>(TANEEN_IMAGES.pollinationBlossom);
  const [sectionOrder, setSectionOrder] = useState<HomeSectionKey[]>([...DEFAULT_HOME_SECTION_ORDER]);
  const [pickerField, setPickerField] = useState<'hero' | 'honey' | 'pollination' | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  useEffect(() => {
    let active = true;
    fetchHomeSettings()
      .then((s) => {
        if (!active || !s) return;
        setHeroTitleAr(s.heroTitleAr || UI_DICT.ar.hero.title);
        setHeroTitleKu(s.heroTitleKu || UI_DICT.ku.hero.title);
        setHeroTitleEn(s.heroTitleEn || UI_DICT.en.hero.title);
        setHeroSubtitleAr(s.heroSubtitleAr || UI_DICT.ar.hero.subtitle);
        setHeroSubtitleKu(s.heroSubtitleKu || UI_DICT.ku.hero.subtitle);
        setHeroSubtitleEn(s.heroSubtitleEn || UI_DICT.en.hero.subtitle);
        if (s.heroImage) setHeroImage(s.heroImage);
        if (s.iraqiHoneyImage) setIraqiHoneyImage(s.iraqiHoneyImage);
        if (s.pollinationImage) setPollinationImage(s.pollinationImage);
        setSectionOrder(normalizeSectionOrder(s.sectionOrder));
      })
      .catch((err) => {
        if (!active) return;
        showStatus('error', reportFirestoreError(err, OperationType.GET, 'siteSettings/home'));
      });
    return () => {
      active = false;
    };
  }, []);

  const moveSection = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= sectionOrder.length) return;
    setSectionOrder((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = [heroImage.trim(), iraqiHoneyImage.trim(), pollinationImage.trim()];
    if (urls.some((u) => u && !u.startsWith('https://') && !u.startsWith('/src/assets/'))) {
      showStatus('error', 'Image URLs must begin with https:// or /src/assets/.');
      return;
    }

    setSaving(true);
    setStatusMsg('');
    try {
      await saveHomeSettings({
        heroTitleAr: heroTitleAr.trim().slice(0, 200),
        heroTitleKu: heroTitleKu.trim().slice(0, 200),
        heroTitleEn: heroTitleEn.trim().slice(0, 200),
        heroSubtitleAr: heroSubtitleAr.trim().slice(0, 500),
        heroSubtitleKu: heroSubtitleKu.trim().slice(0, 500),
        heroSubtitleEn: heroSubtitleEn.trim().slice(0, 500),
        heroImage: heroImage.trim().slice(0, 500),
        iraqiHoneyImage: iraqiHoneyImage.trim().slice(0, 500),
        pollinationImage: pollinationImage.trim().slice(0, 500),
        sectionOrder: normalizeSectionOrder(sectionOrder),
      });
      showStatus('success', 'Home settings saved successfully.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.WRITE, 'siteSettings/home'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl border border-[#E5E5E0] bg-[#FAF9F6] p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[#1D1D1D]">Home Page Hero & Imagery</h3>
      </div>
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
      <input type="text" required value={heroTitleAr} onChange={(e) => setHeroTitleAr(e.target.value)} placeholder="Hero Title AR" dir="rtl" className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]" />
      <input type="text" required value={heroTitleKu} onChange={(e) => setHeroTitleKu(e.target.value)} placeholder="Hero Title KU" dir="rtl" className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]" />
      <input type="text" required value={heroTitleEn} onChange={(e) => setHeroTitleEn(e.target.value)} placeholder="Hero Title EN" dir="ltr" className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]" />
      <textarea rows={2} value={heroSubtitleAr} onChange={(e) => setHeroSubtitleAr(e.target.value)} placeholder="Hero Subtitle AR" dir="rtl" className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]" />
      <textarea rows={2} value={heroSubtitleKu} onChange={(e) => setHeroSubtitleKu(e.target.value)} placeholder="Hero Subtitle KU" dir="rtl" className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]" />
      <textarea rows={2} value={heroSubtitleEn} onChange={(e) => setHeroSubtitleEn(e.target.value)} placeholder="Hero Subtitle EN" dir="ltr" className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]" />
      <div className="space-y-3">
        <div className="flex gap-2">
          <input type="text" value={heroImage} onChange={(e) => setHeroImage(e.target.value)} placeholder="Hero Image URL" dir="ltr" className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#E5E5E0]" />
          <button type="button" onClick={() => setPickerField('hero')} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#1D1D1D] text-white shrink-0 hover:bg-[#333333]">
            <ImageIcon size={14} /> Library
          </button>
        </div>
        <div className="flex gap-2">
          <input type="text" value={iraqiHoneyImage} onChange={(e) => setIraqiHoneyImage(e.target.value)} placeholder="Iraqi Honey Image URL" dir="ltr" className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#E5E5E0]" />
          <button type="button" onClick={() => setPickerField('honey')} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#1D1D1D] text-white shrink-0 hover:bg-[#333333]">
            <ImageIcon size={14} /> Library
          </button>
        </div>
        <div className="flex gap-2">
          <input type="text" value={pollinationImage} onChange={(e) => setPollinationImage(e.target.value)} placeholder="Pollination Image URL" dir="ltr" className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#E5E5E0]" />
          <button type="button" onClick={() => setPickerField('pollination')} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#1D1D1D] text-white shrink-0 hover:bg-[#333333]">
            <ImageIcon size={14} /> Library
          </button>
        </div>
      </div>

      <div className="border-t border-[#E5E5E0] pt-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#1D1D1D]">Home Section Order</span>
          <button
            type="button"
            onClick={() => setSectionOrder([...DEFAULT_HOME_SECTION_ORDER])}
            className="text-xs text-[#525252] underline hover:text-[#1D1D1D]"
          >
            Reset default
          </button>
        </div>
        <div className="border border-[#E5E5E0] bg-white divide-y divide-[#E5E5E0]">
          {sectionOrder.map((key, idx) => (
            <div key={key} className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#1D1D1D]">
                <span className="tabular-nums text-[#525252] me-2">{idx + 1}.</span>
                {SECTION_LABELS[key]}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSection(idx, -1)}
                  className="p-1 border border-[#E5E5E0] disabled:opacity-30 hover:bg-[#FAF9F6]"
                  aria-label={`Move ${SECTION_LABELS[key]} up`}
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  disabled={idx === sectionOrder.length - 1}
                  onClick={() => moveSection(idx, 1)}
                  className="p-1 border border-[#E5E5E0] disabled:opacity-30 hover:bg-[#FAF9F6]"
                  aria-label={`Move ${SECTION_LABELS[key]} down`}
                >
                  <ArrowDown size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-5 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save Home Settings'}
      </button>

      <MediaAssetPickerModal
        open={pickerField !== null}
        onClose={() => setPickerField(null)}
        title="Select Home Page Image"
        onSelect={(asset) => {
          if (pickerField === 'hero') setHeroImage(asset.url);
          if (pickerField === 'honey') setIraqiHoneyImage(asset.url);
          if (pickerField === 'pollination') setPollinationImage(asset.url);
        }}
      />
    </form>
  );
}

export function MessagesAdminTab() {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'reviewed'>('all');
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    setLoading(true);
    try {
      setMessages(await fetchContactMessagesAdmin());
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'contactMessages'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return [m.name, m.email, m.subject, m.message, m.collaborationType].some((value) =>
        (value || '').toLowerCase().includes(q)
      );
    });
  }, [messages, search, statusFilter]);

  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'all';
  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const handleMarkReviewed = async (id: string) => {
    try {
      await markMessageReviewed(id);
      await load();
      showStatus('success', 'Message marked as reviewed.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.UPDATE, `contactMessages/${id}`));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this contact message permanently? This action cannot be undone.')) {
      return;
    }
    try {
      await deleteDocByPath('contactMessages', id);
      await load();
      showStatus('success', 'Message deleted.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.DELETE, `contactMessages/${id}`));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h3 className="text-lg font-bold text-[#1D1D1D]">
          Contact Submissions ({filtered.length}
          {hasActiveFilters ? ` / ${messages.length}` : ''})
        </h3>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search
              size={15}
              className="absolute start-3 top-1/2 -translate-y-1/2 text-[#525252]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, subject, message..."
              aria-label="Search contact messages"
              className="w-full ps-9 pe-3 py-2 text-xs bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'new' | 'reviewed')}
            aria-label="Filter messages by status"
            className="w-full sm:w-auto px-3 py-2 text-xs bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525252]">
          <span>
            Showing {filtered.length} of {messages.length} messages
          </span>
          <button
            type="button"
            onClick={clearFilters}
            className="underline hover:text-[#1D1D1D] font-semibold"
          >
            Clear filters
          </button>
        </div>
      )}

      <StatusBanner type={statusType} message={statusMsg} />

      {loading ? (
        <p
          role="status"
          className="text-sm text-[#525252] border border-[#E5E5E0] p-6 bg-[#FAF9F6]"
        >
          Loading contact messages...
        </p>
      ) : messages.length === 0 ? (
        <p className="text-sm text-[#525252] border border-[#E5E5E0] p-6 bg-[#FAF9F6]">
          No contact inquiries received yet.
        </p>
      ) : filtered.length === 0 ? (
        <div className="border border-dashed border-[#D4D4CE] bg-[#FAF9F6] p-6 text-sm text-[#525252] space-y-3">
          <p>No messages match your search or filter.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 text-xs font-bold bg-[#FCBD00] text-[#1D1D1D] hover:bg-[#E5AC00]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="border border-[#E5E5E0] divide-y divide-[#E5E5E0] bg-white">
          {filtered.map((m) => (
            <li
              key={m.id}
              className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="text-sm font-bold text-[#1D1D1D] break-words">
                  {m.subject} · {m.collaborationType} · {m.status}
                </div>
                <div className="text-xs text-[#525252] break-words">
                  {m.name} ({m.email}) · {m.locale.toUpperCase()}
                </div>
                <p className="text-sm text-[#1D1D1D] leading-relaxed whitespace-pre-wrap break-words">
                  {m.message}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                {m.status === 'new' && (
                  <button
                    type="button"
                    onClick={() => void handleMarkReviewed(m.id)}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold border border-[#1D1D1D]"
                  >
                    <Check size={13} /> Mark Reviewed
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleDelete(m.id)}
                  className="p-2 text-[#525252] hover:text-red-700"
                  aria-label={`Delete message from ${m.name}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
