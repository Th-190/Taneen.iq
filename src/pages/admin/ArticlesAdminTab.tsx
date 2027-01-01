import { useEffect, useState } from 'react';
import { Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { MediaAssetPickerModal } from '../../components/admin/MediaAssetPickerModal';
import { useAuth } from '../../contexts/AuthContext';
import { SYSTEM_CATEGORIES } from '../../data/categories';
import { OperationType, db, reportFirestoreError } from '../../firebase';
import {
  deleteDocByPath,
  fetchAllArticlesAdmin,
  fetchCategories,
  fetchSources,
  makeSafeId,
} from '../../data/firestoreService';
import type {
  ArticleRecord,
  ArticleTranslation,
  CategoryRecord,
  Locale,
  ScientificSourceRecord,
} from '../../types';

const emptyTrans = (): ArticleTranslation => ({
  title: '',
  excerpt: '',
  content: '',
  status: 'draft',
  seoTitle: '',
  seoDescription: '',
  altText: '',
});

export function ArticlesAdminTab() {
  const { user } = useAuth();
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [sources, setSources] = useState<ScientificSourceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeLang, setActiveLang] = useState<Locale>('ar');
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');
  const [saving, setSaving] = useState(false);

  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState('bee-world');
  const [coverImage, setCoverImage] = useState('/src/assets/images/honeycomb_macro_1798400515566.jpg');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [sourceIds, setSourceIds] = useState<string[]>([]);
  const [translations, setTranslations] = useState<Record<Locale, ArticleTranslation>>({
    ar: emptyTrans(),
    ku: emptyTrans(),
    en: emptyTrans(),
  });

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [arts, cats, srcs] = await Promise.all([
        fetchAllArticlesAdmin(),
        fetchCategories(),
        fetchSources(),
      ]);
      setArticles(arts);
      setCategories(cats);
      setSources(srcs);
      setCategoryId((current) => {
        if (editingId) return current;
        if (cats.some((c) => c.id === current || c.slug === current)) return current;
        return cats[0]?.id || current || 'bee-world';
      });
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'articles'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setSlug('');
    setCategoryId(categories[0]?.id || 'bee-world');
    setCoverImage('/src/assets/images/honeycomb_macro_1798400515566.jpg');
    setFeatured(false);
    setSourceIds([]);
    setTranslations({ ar: emptyTrans(), ku: emptyTrans(), en: emptyTrans() });
  };

  const startEdit = (art: ArticleRecord) => {
    setEditingId(art.id);
    setSlug(art.slug);
    setCategoryId(art.categoryId);
    setCoverImage(art.coverImage);
    setFeatured(art.featured);
    setSourceIds(art.sourceIds || []);
    setTranslations({
      ar: { ...art.ar },
      ku: { ...art.ku },
      en: { ...art.en },
    });
    setStatusMsg('');
  };

  const updateLangField = (field: keyof ArticleTranslation, val: string) => {
    setTranslations((prev) => ({
      ...prev,
      [activeLang]: { ...prev[activeLang], [field]: val },
    }));
  };

  const toggleSource = (id: string) => {
    setSourceIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : prev.length < 10 ? [...prev, id] : prev
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const cleanSlug = slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (cleanSlug.length < 2) {
      showStatus('error', 'Slug must be at least 2 lowercase letters, numbers, or hyphens.');
      return;
    }

    const cleanCover = coverImage.trim().slice(0, 500);
    if (
      cleanCover &&
      !cleanCover.startsWith('https://') &&
      !cleanCover.startsWith('/src/assets/')
    ) {
      showStatus('error', 'Cover image URL must start with https:// or /src/assets/.');
      return;
    }

    const sanitizedTrans = (t: ArticleTranslation): ArticleTranslation => ({
      title: t.title.trim().slice(0, 200),
      excerpt: t.excerpt.trim().slice(0, 600),
      content: t.content.trim().slice(0, 50000),
      status: t.status === 'published' && t.title.trim().length > 0 ? 'published' : 'draft',
      seoTitle: t.seoTitle.trim().slice(0, 120),
      seoDescription: t.seoDescription.trim().slice(0, 300),
      altText: t.altText.trim().slice(0, 200),
    });

    const ar = sanitizedTrans(translations.ar);
    const ku = sanitizedTrans(translations.ku);
    const en = sanitizedTrans(translations.en);
    const isPublished =
      ar.status === 'published' || ku.status === 'published' || en.status === 'published';

    setSaving(true);
    setStatusMsg('');
    const targetId = editingId || makeSafeId('art');
    const cleanCatId = categoryId.replace(/[^a-zA-Z0-9_-]/g, '') || categories[0]?.id || 'bee-world';

    try {
      if (editingId) {
        await updateDoc(doc(db, 'articles', targetId), {
          slug: cleanSlug,
          categoryId: cleanCatId,
          coverImage: cleanCover,
          sourceIds,
          isPublished,
          featured,
          ar,
          ku,
          en,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'articles', targetId), {
          slug: cleanSlug,
          categoryId: cleanCatId,
          coverImage: cleanCover,
          sourceIds,
          isPublished,
          featured,
          authorUid: user.uid,
          ar,
          ku,
          en,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      resetForm();
      await load();
      showStatus('success', editingId ? 'Article updated successfully.' : 'Article created successfully.');
    } catch (err) {
      const msg = reportFirestoreError(
        err,
        editingId ? OperationType.UPDATE : OperationType.CREATE,
        `articles/${targetId}`
      );
      showStatus('error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this article permanently? This action cannot be undone.')) {
      return;
    }
    try {
      await deleteDocByPath('articles', id);
      if (editingId === id) resetForm();
      await load();
      showStatus('success', 'Article deleted.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.DELETE, `articles/${id}`));
    }
  };

  const firestoreKeys = new Set<string>();
  for (const c of categories) {
    firestoreKeys.add(c.id);
    firestoreKeys.add(c.slug);
  }
  const missingSystemCategories = SYSTEM_CATEGORIES.filter((sys) => !firestoreKeys.has(sys.id));
  const isPreservedLegacyCategory =
    categoryId &&
    !firestoreKeys.has(categoryId) &&
    !missingSystemCategories.some((sys) => sys.id === categoryId);

  const currentT = translations[activeLang];

  return (
    <div className="grid lg:grid-cols-12 gap-8 items-start">
      {/* Existing Articles List */}
      <div className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#1D1D1D]">
            Articles ({articles.length})
          </h2>
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#1D1D1D] text-white"
          >
            <Plus size={14} /> New
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-[#525252]">Loading...</p>
        ) : articles.length === 0 ? (
          <p className="text-sm text-[#525252] border border-[#E5E5E0] p-5 bg-[#FAF9F6]">
            No articles created yet.
          </p>
        ) : (
          <div className="border border-[#E5E5E0] divide-y divide-[#E5E5E0] bg-white">
            {articles.map((art) => (
              <div key={art.id} className="p-4 flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => startEdit(art)}
                  className="text-start flex-1 min-w-0"
                >
                  <div className="text-sm font-bold text-[#1D1D1D] truncate">
                    {art.ar.title || art.en.title || art.ku.title || art.slug}
                  </div>
                  <div className="text-xs text-[#525252] mt-1 tabular-nums">
                    /{art.slug} · AR:{art.ar.status} · KU:{art.ku.status} · EN:{art.en.status}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(art.id)}
                  className="p-1.5 text-[#525252] hover:text-red-700"
                  aria-label="Delete article"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Article Editor Form */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-7 border border-[#E5E5E0] bg-[#FAF9F6] p-6 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-[#E5E5E0] pb-3">
          <h3 className="text-base font-bold text-[#1D1D1D]">
            {editingId ? 'Edit Article' : 'Create Multilingual Article'}
          </h3>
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

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-semibold">URL Slug (English letters/hyphens)</span>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="iraqi-honey-quality"
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
              dir="ltr"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-semibold">Category</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
            >
              {categories.length > 0 && (
                <optgroup label="Firestore Categories">
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn} ({c.nameAr})
                    </option>
                  ))}
                </optgroup>
              )}
              {missingSystemCategories.length > 0 && (
                <optgroup label="System Categories">
                  {missingSystemCategories.map((sys) => (
                    <option key={sys.id} value={sys.id}>
                      {sys.label.en} ({sys.label.ar})
                    </option>
                  ))}
                </optgroup>
              )}
              {isPreservedLegacyCategory && (
                <optgroup label="Current Category">
                  <option value={categoryId}>{categoryId}</option>
                </optgroup>
              )}
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <div className="grid sm:grid-cols-12 gap-4 items-end">
            <label className="sm:col-span-9 block space-y-1">
              <span className="text-xs font-semibold">Cover Image URL (https:// or /src/assets/...)</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#1D1D1D] text-white shrink-0 hover:bg-[#333333]"
                >
                  <ImageIcon size={14} />
                  <span>Library</span>
                </button>
              </div>
            </label>
            <label className="sm:col-span-3 flex items-center gap-2 pb-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Featured
            </label>
          </div>
          {coverImage.trim() && (coverImage.startsWith('https://') || coverImage.startsWith('/src/assets/')) && (
            <div className="w-36 h-20 border border-[#E5E5E0] bg-[#F3F2ED] overflow-hidden">
              <img src={coverImage} alt="Cover preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {/* Language Translation Tabs */}
        <div className="border border-[#E5E5E0] bg-white p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#E5E5E0] pb-3">
            <div className="flex gap-2">
              {(['ar', 'ku', 'en'] as Locale[]).map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setActiveLang(loc)}
                  className={`px-3 py-1.5 text-xs font-bold border ${
                    activeLang === loc
                      ? 'bg-[#FCBD00] text-[#1D1D1D] border-[#FCBD00]'
                      : 'bg-white text-[#525252] border-[#E5E5E0]'
                  }`}
                >
                  {loc.toUpperCase()} ({translations[loc].status})
                </button>
              ))}
            </div>
            <select
              value={currentT.status}
              onChange={(e) => updateLangField('status', e.target.value)}
              className="px-2.5 py-1.5 text-xs font-semibold border border-[#E5E5E0]"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div dir={activeLang === 'en' ? 'ltr' : 'rtl'} className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Title ({activeLang.toUpperCase()})</span>
              <input
                type="text"
                maxLength={200}
                value={currentT.title}
                onChange={(e) => updateLangField('title', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E5E0]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Excerpt</span>
              <textarea
                rows={2}
                maxLength={600}
                value={currentT.excerpt}
                onChange={(e) => updateLangField('excerpt', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E5E0]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Content (separate paragraphs with blank line)</span>
              <textarea
                rows={6}
                maxLength={50000}
                value={currentT.content}
                onChange={(e) => updateLangField('content', e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E5E5E0]"
              />
            </label>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold">SEO Title</span>
                <input
                  type="text"
                  maxLength={120}
                  value={currentT.seoTitle}
                  onChange={(e) => updateLangField('seoTitle', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E0]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold">Image Alt Text</span>
                <input
                  type="text"
                  maxLength={200}
                  value={currentT.altText}
                  onChange={(e) => updateLangField('altText', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-[#E5E5E0]"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">SEO Description</span>
              <input
                type="text"
                maxLength={300}
                value={currentT.seoDescription}
                onChange={(e) => updateLangField('seoDescription', e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[#E5E5E0]"
              />
            </label>
          </div>
        </div>

        {/* Link Scientific Sources */}
        {sources.length > 0 && (
          <div className="space-y-2">
            <span className="text-xs font-semibold block">Linked Scientific Sources (max 10)</span>
            <div className="flex flex-wrap gap-2">
              {sources.map((src) => {
                const checked = sourceIds.includes(src.id);
                return (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => toggleSource(src.id)}
                    className={`px-3 py-1.5 text-xs border ${
                      checked
                        ? 'bg-[#1D1D1D] text-white border-[#1D1D1D]'
                        : 'bg-white text-[#525252] border-[#E5E5E0]'
                    }`}
                  >
                    {src.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold hover:bg-[#E5AC00] disabled:opacity-60"
        >
          {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Article'}
        </button>
      </form>

      <MediaAssetPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Select Article Cover Image"
        onSelect={(asset) => {
          setCoverImage(asset.url);
          if (asset.altText) {
            setTranslations((prev) => ({
              ...prev,
              [activeLang]: prev[activeLang].altText
                ? prev[activeLang]
                : { ...prev[activeLang], altText: asset.altText.slice(0, 200) },
            }));
          }
        }}
      />
    </div>
  );
}
