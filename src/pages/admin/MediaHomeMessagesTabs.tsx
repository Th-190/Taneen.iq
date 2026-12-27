import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Image as ImageIcon, Trash2 } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ImagesLibrarySection } from '../../components/admin/ImagesLibrarySection';
import { MediaAssetPickerModal } from '../../components/admin/MediaAssetPickerModal';
import { OperationType, db, reportFirestoreError } from '../../firebase';
import { TANEEN_IMAGES } from '../../data/assets';
import {
  DEFAULT_HOME_SECTION_ORDER,
  normalizeSectionOrder,
  type HomeSectionKey,
} from '../../data/categories';
import {
  deleteDocByPath,
  fetchAllMediaAdmin,
  fetchContactMessagesAdmin,
  fetchHomeSettings,
  makeSafeId,
  markMessageReviewed,
  saveHomeSettings,
} from '../../data/firestoreService';
import { UI_DICT } from '../../i18n/translations';
import type {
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

export function MediaAdminTab() {
  const [items, setItems] = useState<MediaItemRecord[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState<string>(TANEEN_IMAGES.zagrosApiary);
  const [mediaType, setMediaType] = useState<MediaType>('video');
  const [language, setLanguage] = useState<Locale | 'all'>('ar');
  const [isPublished, setIsPublished] = useState(true);
  const [subTab, setSubTab] = useState<'images' | 'videos'>('images');
  const [thumbPickerOpen, setThumbPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    try {
      setItems(await fetchAllMediaAdmin());
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'videos'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanYt = youtubeUrl.trim();
    const cleanThumb = thumbnailUrl.trim();
    if (!cleanYt.startsWith('https://')) {
      showStatus('error', 'YouTube URL must begin with https://');
      return;
    }
    if (
      cleanThumb &&
      !cleanThumb.startsWith('https://') &&
      !cleanThumb.startsWith('/src/assets/')
    ) {
      showStatus('error', 'Thumbnail URL must begin with https:// or /src/assets/.');
      return;
    }

    setSaving(true);
    setStatusMsg('');
    const id = makeSafeId('vid');
    try {
      await setDoc(doc(db, 'videos', id), {
        title: title.trim().slice(0, 200),
        description: description.trim().slice(0, 1000),
        categoryId: 'media',
        language,
        mediaType,
        youtubeUrl: cleanYt.slice(0, 500),
        thumbnailUrl: cleanThumb.slice(0, 500),
        isPublished,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setDescription('');
      setYoutubeUrl('');
      await load();
      showStatus('success', 'Media item saved successfully.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.CREATE, `videos/${id}`));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDocByPath('videos', id);
      await load();
      showStatus('success', 'Media item deleted.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.DELETE, `videos/${id}`));
    }
  };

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
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 border border-[#E5E5E0] divide-y divide-[#E5E5E0] bg-white">
            {items.length === 0 ? (
              <p className="p-5 text-sm text-[#525252]">No media items added yet.</p>
            ) : (
              items.map((v) => (
                <div key={v.id} className="p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#1D1D1D]">{v.title}</div>
                    <div className="text-xs text-[#525252]">
                      {v.mediaType} · {v.language.toUpperCase()} · {v.isPublished ? 'Published' : 'Draft'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(v.id)}
                    className="p-1.5 text-[#525252] hover:text-red-700"
                    aria-label="Delete media item"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAdd} className="lg:col-span-6 border border-[#E5E5E0] bg-[#FAF9F6] p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1D1D1D]">Add YouTube Media Item</h3>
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
            <input
              type="text"
              required
              placeholder="Video Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
            />
            <textarea
              rows={3}
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
            />
            <input
              type="url"
              required
              placeholder="https://www.youtube.com/watch?v=..."
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
              dir="ltr"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Thumbnail URL"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setThumbPickerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#1D1D1D] text-white shrink-0 hover:bg-[#333333]"
              >
                <ImageIcon size={14} />
                <span>Library</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as MediaType)}
                className="px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
              >
                <option value="video">Video</option>
                <option value="reel">Reel</option>
                <option value="interview">Interview</option>
                <option value="infographic">Infographic</option>
              </select>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Locale | 'all')}
                className="px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
              >
                <option value="ar">AR</option>
                <option value="ku">KU</option>
                <option value="en">EN</option>
                <option value="all">ALL</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Publish immediately
            </label>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Video'}
            </button>
          </form>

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
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    try {
      setMessages(await fetchContactMessagesAdmin());
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'contactMessages'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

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
      <h3 className="text-lg font-bold text-[#1D1D1D]">
        Contact Submissions ({messages.length})
      </h3>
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
      {messages.length === 0 ? (
        <p className="text-sm text-[#525252] border border-[#E5E5E0] p-6 bg-[#FAF9F6]">
          No contact inquiries received yet.
        </p>
      ) : (
        <div className="border border-[#E5E5E0] divide-y divide-[#E5E5E0] bg-white">
          {messages.map((m) => (
            <div key={m.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="text-sm font-bold text-[#1D1D1D]">
                  {m.subject} · {m.collaborationType} · {m.status}
                </div>
                <div className="text-xs text-[#525252]">
                  {m.name} ({m.email}) · {m.locale.toUpperCase()}
                </div>
                <p className="text-sm text-[#1D1D1D] leading-relaxed whitespace-pre-wrap">
                  {m.message}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {m.status === 'new' && (
                  <button
                    type="button"
                    onClick={() => void handleMarkReviewed(m.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-[#1D1D1D]"
                  >
                    <Check size={13} /> Mark Reviewed
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleDelete(m.id)}
                  className="p-1.5 text-[#525252] hover:text-red-700"
                  aria-label="Delete message"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
