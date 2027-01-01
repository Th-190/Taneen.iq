import { useEffect, useMemo, useState } from 'react';
import { Download, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { MediaAssetPickerModal } from '../../components/admin/MediaAssetPickerModal';
import { useAuth } from '../../contexts/AuthContext';
import { SYSTEM_CATEGORIES } from '../../data/categories';
import {
  ENCYCLOPEDIA_DOMAINS,
  getDomainDef,
  getSectionLabel,
} from '../../data/encyclopediaSchema';
import {
  deleteEncyclopediaEntry,
  fetchEncyclopediaAdmin,
  importStaticDomainEntries,
  saveEncyclopediaEntry,
} from '../../data/encyclopediaService';
import { fetchCategories, fetchSources, makeSafeId } from '../../data/firestoreService';
import { OperationType, reportFirestoreError } from '../../firebase';
import type {
  CategoryRecord,
  EncyclopediaDomain,
  EncyclopediaEntryRecord,
  Locale,
  PublishStatus,
  ScientificSourceRecord,
} from '../../types';

function formatDate(ts: EncyclopediaEntryRecord['updatedAt']): string {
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

export function EncyclopediaAdminTab() {
  const { user } = useAuth();
  const [filterDomain, setFilterDomain] = useState<EncyclopediaDomain>('bee-world');
  const [filterLocale, setFilterLocale] = useState<Locale>('ar');
  const [filterSection, setFilterSection] = useState<string>('all');

  const [entries, setEntries] = useState<EncyclopediaEntryRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [sources, setSources] = useState<ScientificSourceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');
  const [pickerOpen, setPickerOpen] = useState(false);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingMeta, setEditingMeta] = useState<{
    createdAt: EncyclopediaEntryRecord['createdAt'];
    updatedAt: EncyclopediaEntryRecord['updatedAt'];
  } | null>(null);
  const [slug, setSlug] = useState('');
  const [domain, setDomain] = useState<EncyclopediaDomain>('bee-world');
  const [sectionKey, setSectionKey] = useState('types');
  const [categoryId, setCategoryId] = useState('bee-world');
  const [locale, setLocale] = useState<Locale>('ar');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [factsText, setFactsText] = useState('');
  const [isMyth, setIsMyth] = useState(false);
  const [verdict, setVerdict] = useState('');
  const [sourceIds, setSourceIds] = useState<string[]>([]);
  const [sourceLabel, setSourceLabel] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [order, setOrder] = useState(1);
  const [status, setStatus] = useState<PublishStatus>('draft');

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const loadData = async (d: EncyclopediaDomain, l: Locale) => {
    setLoading(true);
    try {
      const [list, cats, srcs] = await Promise.all([
        fetchEncyclopediaAdmin(d, l, 120),
        fetchCategories(),
        fetchSources(),
      ]);
      setEntries(list);
      setCategories(cats);
      setSources(srcs);
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'encyclopediaEntries'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setFilterSection('all');
    void loadData(filterDomain, filterLocale);
  }, [filterDomain, filterLocale]);

  const resetForm = (nextDomain = filterDomain, nextLocale = filterLocale) => {
    const def = getDomainDef(nextDomain);
    setEditingId(null);
    setEditingMeta(null);
    setSlug('');
    setDomain(nextDomain);
    setSectionKey(def.sections[0]?.key || 'types');
    setCategoryId(nextDomain);
    setLocale(nextLocale);
    setTitle('');
    setDescription('');
    setContent('');
    setCoverImage('');
    setFactsText('');
    setIsMyth(false);
    setVerdict('');
    setSourceIds([]);
    setSourceLabel('');
    setSourceUrl('');
    setOrder(entries.length + 1);
    setStatus('draft');
  };

  const startEdit = (entry: EncyclopediaEntryRecord) => {
    setEditingId(entry.id);
    setEditingMeta({ createdAt: entry.createdAt, updatedAt: entry.updatedAt });
    setSlug(entry.slug);
    setDomain(entry.domain);
    setSectionKey(entry.sectionKey);
    setCategoryId(entry.categoryId);
    setLocale(entry.locale);
    setTitle(entry.title);
    setDescription(entry.description);
    setContent(entry.content);
    setCoverImage(entry.coverImage);
    setFactsText((entry.facts || []).join('\n'));
    setIsMyth(Boolean(entry.isMyth));
    setVerdict(entry.verdict || '');
    setSourceIds(entry.sourceIds || []);
    setSourceLabel(entry.sourceLabel || '');
    setSourceUrl(entry.sourceUrl || '');
    setOrder(entry.order || 0);
    setStatus(entry.status);
    setStatusMsg('');
  };

  const handleDomainChange = (nextDomain: EncyclopediaDomain) => {
    setDomain(nextDomain);
    const def = getDomainDef(nextDomain);
    if (!def.sections.some((s) => s.key === sectionKey)) {
      setSectionKey(def.sections[0]?.key || 'types');
    }
    if (!editingId) {
      setCategoryId(nextDomain);
    }
  };

  const toggleSource = (id: string) => {
    setSourceIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : prev.length < 10 ? [...prev, id] : prev
    );
  };

  const handleImport = async () => {
    if (!user) return;
    setImporting(true);
    setStatusMsg('');
    try {
      const result = await importStaticDomainEntries(filterDomain, filterLocale, user.uid);
      await loadData(filterDomain, filterLocale);
      showStatus(
        'success',
        `Imported ${result.created} new entries (${result.skipped} already existed, skipped).`
      );
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.WRITE, 'encyclopediaEntries'));
    } finally {
      setImporting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const cleanSlug = slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (cleanSlug.length < 2) {
      showStatus('error', 'Slug must be at least 2 lowercase letters, numbers, or hyphens.');
      return;
    }

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const cleanContent = content.trim();
    const cleanCover = coverImage.trim();
    const cleanSourceUrl = sourceUrl.trim();

    if (!cleanTitle) {
      showStatus('error', 'Title is required.');
      return;
    }

    if (status === 'published' && (cleanTitle.length < 2 || cleanDesc.length < 1 || cleanContent.length < 5)) {
      showStatus(
        'error',
        'Incomplete entries cannot be published. Provide Title, Description, and Content first, or save as Draft.'
      );
      return;
    }

    if (cleanCover && !cleanCover.startsWith('https://') && !cleanCover.startsWith('/src/assets/')) {
      showStatus('error', 'Image URL must start with https:// or /src/assets/.');
      return;
    }

    if (cleanSourceUrl && !cleanSourceUrl.startsWith('https://')) {
      showStatus('error', 'Source URL must start with https://');
      return;
    }

    const facts = factsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 12);

    const targetId = editingId || makeSafeId(`enc-${domain}`);
    setSaving(true);
    setStatusMsg('');

    try {
      await saveEncyclopediaEntry(
        targetId,
        {
          slug: cleanSlug,
          domain,
          sectionKey,
          categoryId: categoryId.replace(/[^a-zA-Z0-9_-]/g, '') || domain,
          locale,
          title: cleanTitle,
          description: cleanDesc,
          content: cleanContent,
          coverImage: cleanCover,
          facts,
          isMyth,
          verdict: verdict.trim(),
          sourceIds,
          sourceLabel: sourceLabel.trim(),
          sourceUrl: cleanSourceUrl,
          order: Number(order) || 0,
          status,
          isPublished: status === 'published',
        },
        user.uid,
        Boolean(editingId)
      );

      const filtersChanged = domain !== filterDomain || locale !== filterLocale;
      if (filtersChanged) {
        // Changing the filter triggers the effect below, which reloads once for the new
        // domain/locale. Do not call loadData here as well, to avoid a duplicate fetch.
        setFilterSection('all');
        setFilterDomain(domain);
        setFilterLocale(locale);
      } else {
        await loadData(domain, locale);
      }
      resetForm(domain, locale);
      showStatus(
        'success',
        editingId ? 'Encyclopedia entry updated.' : 'Encyclopedia entry created.'
      );
    } catch (err) {
      showStatus(
        'error',
        reportFirestoreError(
          err,
          editingId ? OperationType.UPDATE : OperationType.CREATE,
          `encyclopediaEntries/${targetId}`
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this encyclopedia entry permanently? This action cannot be undone.')) {
      return;
    }
    try {
      await deleteEncyclopediaEntry(id);
      if (editingId === id) resetForm();
      await loadData(filterDomain, filterLocale);
      showStatus('success', 'Entry deleted.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.DELETE, `encyclopediaEntries/${id}`));
    }
  };

  const filterDomainDef = getDomainDef(filterDomain);
  const formDomainDef = getDomainDef(domain);

  const visibleEntries = useMemo(() => {
    if (filterSection === 'all') return entries;
    return entries.filter((e) => e.sectionKey === filterSection);
  }, [entries, filterSection]);

  const firestoreKeys = new Set<string>();
  categories.forEach((c) => {
    firestoreKeys.add(c.id);
    firestoreKeys.add(c.slug);
  });
  const missingSysCats = SYSTEM_CATEGORIES.filter((s) => !firestoreKeys.has(s.id));

  return (
    <div className="space-y-6">
      {/* Domain & Locale Toolbar */}
      <div className="border border-[#E5E5E0] bg-[#FAF9F6] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {ENCYCLOPEDIA_DOMAINS.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setFilterDomain(d.key)}
              className={`px-3.5 py-2 text-xs font-bold border ${
                filterDomain === d.key
                  ? 'bg-[#FCBD00] text-[#1D1D1D] border-[#FCBD00]'
                  : 'bg-white text-[#525252] border-[#E5E5E0] hover:text-[#1D1D1D]'
              }`}
            >
              {d.label.en} ({d.label.ar})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-[#E5E5E0] bg-white">
            {(['ar', 'ku', 'en'] as Locale[]).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setFilterLocale(loc)}
                className={`px-3 py-1.5 text-xs font-bold ${
                  filterLocale === loc ? 'bg-[#1D1D1D] text-white' : 'text-[#525252]'
                }`}
              >
                {loc.toUpperCase()}
              </button>
            ))}
          </div>

          <select
            value={filterSection}
            onChange={(e) => setFilterSection(e.target.value)}
            className="px-2.5 py-1.5 text-xs bg-white border border-[#E5E5E0]"
          >
            <option value="all">All Sections</option>
            {filterDomainDef.sections.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label.en}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={importing}
            onClick={() => void handleImport()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#1D1D1D] text-white hover:bg-[#333333] disabled:opacity-60"
            title="Safely imports existing verbatim static content for this domain & language without overwriting existing records"
          >
            <Download size={14} />
            <span>{importing ? 'Importing...' : `Import Static (${filterLocale.toUpperCase()})`}</span>
          </button>
        </div>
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

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Entries List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#1D1D1D]">
              {filterDomainDef.label.en} · {filterLocale.toUpperCase()} ({visibleEntries.length})
            </h2>
            <button
              type="button"
              onClick={() => resetForm(filterDomain, filterLocale)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#1D1D1D] text-white"
            >
              <Plus size={14} /> New
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-[#525252]">Loading entries...</p>
          ) : visibleEntries.length === 0 ? (
            <div className="border border-dashed border-[#D4D4CE] bg-[#FAF9F6] p-6 text-xs text-[#525252] space-y-2 leading-relaxed">
              <p className="font-bold text-[#1D1D1D]">
                No Firestore entries for {filterDomainDef.label.en} ({filterLocale.toUpperCase()}) yet.
              </p>
              <p>
                Public pages are safely displaying the existing static content until you import or create entries. Click <strong>Import Static</strong> above to migrate the existing content verbatim into Firestore without overwriting anything.
              </p>
            </div>
          ) : (
            <div className="border border-[#E5E5E0] divide-y divide-[#E5E5E0] bg-white max-h-[680px] overflow-y-auto">
              {visibleEntries.map((entry) => (
                <div key={entry.id} className="p-3.5 flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => startEdit(entry)}
                    className="text-start flex-1 min-w-0"
                  >
                    <div className="text-sm font-bold text-[#1D1D1D] truncate">
                      {entry.title}
                    </div>
                    <div className="text-[11px] text-[#525252] mt-1">
                      {getSectionLabel(entry.domain, entry.sectionKey, 'en')} · /{entry.slug} · #{entry.order} ·{' '}
                      <span className={entry.status === 'published' ? 'text-green-700 font-semibold' : 'text-amber-700 font-semibold'}>
                        {entry.status}
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(entry.id)}
                    className="p-1.5 text-[#525252] hover:text-red-700"
                    aria-label="Delete entry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Editor Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 border border-[#E5E5E0] bg-[#FAF9F6] p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E0] pb-3">
            <h3 className="text-base font-bold text-[#1D1D1D]">
              {editingId ? 'Edit Encyclopedia Entry' : 'Create Encyclopedia Entry'}
            </h3>
            {editingMeta && (
              <span className="text-[11px] text-[#525252] tabular-nums">
                Created: {formatDate(editingMeta.createdAt)} · Updated: {formatDate(editingMeta.updatedAt)}
              </span>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Domain</span>
              <select
                value={domain}
                onChange={(e) => handleDomainChange(e.target.value as EncyclopediaDomain)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#E5E5E0]"
              >
                {ENCYCLOPEDIA_DOMAINS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.label.en}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Section</span>
              <select
                value={sectionKey}
                onChange={(e) => setSectionKey(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#E5E5E0]"
              >
                {formDomainDef.sections.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label.en} ({s.label.ar})
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Language</span>
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#E5E5E0]"
              >
                <option value="ar">Arabic (AR)</option>
                <option value="ku">Kurdish (KU)</option>
                <option value="en">English (EN)</option>
              </select>
            </label>
          </div>

          <div className="grid sm:grid-cols-12 gap-3">
            <label className="sm:col-span-5 block space-y-1">
              <span className="text-xs font-semibold">Slug (shared across languages)</span>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="queen"
                dir="ltr"
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5E5E0]"
              />
            </label>
            <label className="sm:col-span-4 block space-y-1">
              <span className="text-xs font-semibold">Category</span>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#E5E5E0]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
                {missingSysCats.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label.en}
                  </option>
                ))}
              </select>
            </label>
            <label className="sm:col-span-3 block space-y-1">
              <span className="text-xs font-semibold">Order</span>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5E5E0]"
              />
            </label>
          </div>

          <div dir={locale === 'en' ? 'ltr' : 'rtl'} className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Title</span>
              <input
                type="text"
                required
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold">Short Description / Summary</span>
              <textarea
                rows={2}
                maxLength={800}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold">
                Content (separate paragraphs with a blank line)
              </span>
              <textarea
                rows={5}
                maxLength={25000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold">Key Scientific Facts (one per line, max 12)</span>
              <textarea
                rows={3}
                value={factsText}
                onChange={(e) => setFactsText(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5E5E0]"
              />
            </label>

            {domain === 'knowledge' && sectionKey === 'myth-fact' && (
              <div className="grid sm:grid-cols-2 gap-3 p-3 bg-white border border-[#E5E5E0]">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={isMyth}
                    onChange={(e) => setIsMyth(e.target.checked)}
                  />
                  Mark as Myth (unchecked = Fact)
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={verdict}
                  onChange={(e) => setVerdict(e.target.value)}
                  placeholder="Verdict label (e.g. خرافة / Myth)"
                  className="px-2.5 py-1.5 text-xs border border-[#E5E5E0]"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold block">Image URL (optional)</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://... or /src/assets/..."
                dir="ltr"
                className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-[#E5E5E0]"
              />
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-[#1D1D1D] text-white shrink-0"
              >
                <ImageIcon size={14} /> Library
              </button>
            </div>
            {coverImage && (coverImage.startsWith('https://') || coverImage.startsWith('/src/assets/')) && (
              <div className="w-32 h-20 border border-[#E5E5E0] bg-white overflow-hidden">
                <img src={coverImage} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Primary Source Label (optional)</span>
              <input
                type="text"
                maxLength={200}
                value={sourceLabel}
                onChange={(e) => setSourceLabel(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5E5E0]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Primary Source URL (https://)</span>
              <input
                type="text"
                maxLength={500}
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                dir="ltr"
                className="w-full px-3 py-2 text-xs bg-white border border-[#E5E5E0]"
              />
            </label>
          </div>

          {sources.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-semibold block">Linked Verified Sources (max 10)</span>
              <div className="flex flex-wrap gap-1.5">
                {sources.map((src) => {
                  const active = sourceIds.includes(src.id);
                  return (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() => toggleSource(src.id)}
                      className={`px-2.5 py-1 text-[11px] border ${
                        active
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

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5E5E0]">
            <label className="flex items-center gap-2 text-xs font-semibold">
              <span>Status:</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PublishStatus)}
                className="px-2.5 py-1.5 text-xs bg-white border border-[#E5E5E0]"
              >
                <option value="draft">Draft (hidden from public)</option>
                <option value="published">Published (live on site)</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold hover:bg-[#E5AC00] disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Entry'}
            </button>
          </div>
        </form>
      </div>

      <MediaAssetPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Select Encyclopedia Image"
        onSelect={(asset) => setCoverImage(asset.url)}
      />
    </div>
  );
}
