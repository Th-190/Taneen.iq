import { useEffect, useRef, useState } from 'react';
import { Edit3, Trash2, X } from 'lucide-react';
import {
  collection,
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
import { OperationType, db, reportFirestoreError } from '../../firebase';
import {
  deleteDocByPath,
  fetchCategories,
  fetchSources,
  findCategoryReferences,
  findSourceReferences,
  makeSafeId,
  type ContentReference,
} from '../../data/firestoreService';
import type { CategoryRecord, ScientificSourceRecord } from '../../types';

function formatTimestamp(ts: CategoryRecord['createdAt']): string {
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

function BlockedReferences({
  title,
  refs,
  onDismiss,
}: {
  title: string;
  refs: ContentReference[];
  onDismiss: () => void;
}) {
  return (
    <div
      role="alert"
      className="border border-amber-400 bg-amber-50 p-4 text-xs text-amber-950 space-y-2"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-bold break-words">{title}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="p-0.5 hover:bg-amber-100 shrink-0"
          aria-label="Dismiss reference list"
        >
          <X size={14} />
        </button>
      </div>
      <ul className="list-disc ps-5 space-y-1 break-words">
        {refs.map((r) => (
          <li key={`${r.type}-${r.id}`}>
            <span className="uppercase font-semibold">{r.type}</span>: {r.label} (
            {r.published ? 'Published' : 'Draft'})
          </li>
        ))}
      </ul>
      <p className="text-[11px] leading-relaxed">
        Unlink this item from the listed content in its admin tab before deleting.
      </p>
    </div>
  );
}

export function CategoriesAdminTab() {
  const [items, setItems] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCreatedAt, setEditingCreatedAt] = useState<CategoryRecord['createdAt']>(null);
  const [slug, setSlug] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [nameKu, setNameKu] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [descriptionKu, setDescriptionKu] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [orderInput, setOrderInput] = useState('1');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');
  const [blockedRefs, setBlockedRefs] = useState<{
    title: string;
    refs: ContentReference[];
  } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    setLoading(true);
    try {
      setItems(await fetchCategories());
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'categories'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setEditingCreatedAt(null);
    setSlug('');
    setNameAr('');
    setNameKu('');
    setNameEn('');
    setDescriptionAr('');
    setDescriptionKu('');
    setDescriptionEn('');
    setOrderInput('1');
  };

  const startEdit = (category: CategoryRecord) => {
    setEditingId(category.id);
    setEditingCreatedAt(category.createdAt);
    setSlug(category.slug);
    setNameAr(category.nameAr || '');
    setNameKu(category.nameKu || '');
    setNameEn(category.nameEn || '');
    setDescriptionAr(category.descriptionAr || '');
    setDescriptionKu(category.descriptionKu || '');
    setDescriptionEn(category.descriptionEn || '');
    setOrderInput(String(category.order ?? 1));
    setStatusMsg('');
    setBlockedRefs(null);
    scrollFormIntoViewOnMobile(formRef.current);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setBlockedRefs(null);

    const cleanSlug = slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!/^[a-z0-9-]{2,80}$/.test(cleanSlug)) {
      showStatus(
        'error',
        'Slug must be 2–80 lowercase English letters, numbers, or hyphens.'
      );
      return;
    }

    const cleanNameAr = nameAr.trim();
    const cleanNameKu = nameKu.trim();
    const cleanNameEn = nameEn.trim();
    if (!cleanNameAr || !cleanNameKu || !cleanNameEn) {
      showStatus('error', 'Arabic, Kurdish, and English names are all required.');
      return;
    }
    if ([cleanNameAr, cleanNameKu, cleanNameEn].some((n) => n.length > 120)) {
      showStatus('error', 'Category names must be 120 characters or fewer.');
      return;
    }

    const cleanDescAr = descriptionAr.trim();
    const cleanDescKu = descriptionKu.trim();
    const cleanDescEn = descriptionEn.trim();
    if ([cleanDescAr, cleanDescKu, cleanDescEn].some((d) => d.length > 400)) {
      showStatus('error', 'Category descriptions must be 400 characters or fewer.');
      return;
    }

    const trimmedOrder = orderInput.trim();
    const parsedOrder = Number(trimmedOrder);
    if (!trimmedOrder || !Number.isFinite(parsedOrder)) {
      showStatus('error', 'Display order must be a valid number.');
      return;
    }

    if (
      items.some(
        (c) => c.id !== editingId && (c.id === cleanSlug || c.slug === cleanSlug)
      )
    ) {
      showStatus(
        'error',
        `A category with slug "${cleanSlug}" already exists. Please choose a different slug.`
      );
      return;
    }

    const isUpdate = Boolean(editingId);
    const targetId = editingId || cleanSlug;
    const payload = {
      slug: cleanSlug,
      nameAr: cleanNameAr,
      nameKu: cleanNameKu,
      nameEn: cleanNameEn,
      descriptionAr: cleanDescAr,
      descriptionKu: cleanDescKu,
      descriptionEn: cleanDescEn,
      order: parsedOrder,
    };

    setSaving(true);
    try {
      // Server-side duplicate check for slug/ID even if the local list is stale or capped.
      const slugSnap = await getDocs(
        query(
          collection(db, 'categories'),
          where('slug', '==', cleanSlug),
          limit(5)
        )
      );
      if (slugSnap.docs.some((d) => d.id !== editingId)) {
        showStatus(
          'error',
          `A category with slug "${cleanSlug}" already exists. Please choose a different slug.`
        );
        return;
      }
      if (!isUpdate || cleanSlug !== editingId) {
        const idSnap = await getDoc(doc(db, 'categories', cleanSlug));
        if (idSnap.exists()) {
          showStatus(
            'error',
            `A category with slug or ID "${cleanSlug}" already exists. Please choose a different slug.`
          );
          return;
        }
      }

      if (isUpdate && editingId) {
        // Strictly matches categories update affectedKeys().hasOnly(...) in firestore.rules.
        // Never send createdAt; it is immutable.
        await updateDoc(doc(db, 'categories', editingId), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'categories', targetId), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      resetForm();
      await load();
      showStatus(
        'success',
        isUpdate ? 'Category updated successfully.' : 'Category saved successfully.'
      );
    } catch (err) {
      showStatus(
        'error',
        reportFirestoreError(
          err,
          isUpdate ? OperationType.UPDATE : OperationType.CREATE,
          `categories/${targetId}`
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: CategoryRecord) => {
    setStatusMsg('');
    setBlockedRefs(null);
    setDeletingId(category.id);
    try {
      let refs: ContentReference[];
      try {
        refs = await findCategoryReferences(category.id);
      } catch (err) {
        showStatus('error', reportFirestoreError(err, OperationType.LIST, 'categories'));
        return;
      }
      if (refs.length > 0) {
        setBlockedRefs({
          title: `Referenced content blocking deletion of category "${category.nameEn || category.id}":`,
          refs,
        });
        showStatus(
          'error',
          `Cannot delete category "${category.nameEn || category.id}" because it is referenced by ${refs.length} content item(s).`
        );
        return;
      }

      const confirmed = window.confirm(
        `Delete category "${category.nameEn || category.id}" (${category.id}) permanently? This action cannot be undone.`
      );
      if (!confirmed) return;

      await deleteDocByPath('categories', category.id);
      if (editingId === category.id) resetForm();
      await load();
      showStatus('success', 'Category deleted.');
    } catch (err) {
      showStatus(
        'error',
        reportFirestoreError(err, OperationType.DELETE, `categories/${category.id}`)
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <StatusBanner type={statusType} message={statusMsg} />
      {blockedRefs && (
        <BlockedReferences
          title={blockedRefs.title}
          refs={blockedRefs.refs}
          onDismiss={() => setBlockedRefs(null)}
        />
      )}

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
                {editingId ? 'Edit Category' : 'Add Category'}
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

          <label className="block space-y-1" htmlFor="category-slug">
            <span className="text-xs font-semibold text-[#1D1D1D]">
              Slug * <span className="font-normal text-[#525252]">(English letters, numbers, hyphens)</span>
            </span>
            <input
              id="category-slug"
              type="text"
              required
              aria-required="true"
              maxLength={80}
              placeholder="e.g. pollination"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
              dir="ltr"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
          </label>
          {editingId && (
            <p className="text-[11px] text-[#525252] leading-relaxed break-all">
              Document ID <span className="font-mono" dir="ltr">{editingId}</span> is immutable.
              Existing articles keep referencing this ID even if you change the slug.
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1" htmlFor="category-name-ar">
              <span className="text-xs font-semibold text-[#1D1D1D]">Arabic Name *</span>
              <input
                id="category-name-ar"
                type="text"
                required
                aria-required="true"
                maxLength={120}
                placeholder="الاسم بالعربية"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                dir="rtl"
                lang="ar"
              />
            </label>
            <label className="block space-y-1" htmlFor="category-name-ku">
              <span className="text-xs font-semibold text-[#1D1D1D]">Kurdish Name *</span>
              <input
                id="category-name-ku"
                type="text"
                required
                aria-required="true"
                maxLength={120}
                placeholder="ناوی کوردی"
                value={nameKu}
                onChange={(e) => setNameKu(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                dir="rtl"
                lang="ku"
              />
            </label>
            <label className="block space-y-1" htmlFor="category-name-en">
              <span className="text-xs font-semibold text-[#1D1D1D]">English Name *</span>
              <input
                id="category-name-en"
                type="text"
                required
                aria-required="true"
                maxLength={120}
                placeholder="English name"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                dir="ltr"
                lang="en"
              />
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1" htmlFor="category-desc-ar">
              <span className="text-xs font-semibold text-[#1D1D1D]">Arabic Description</span>
              <textarea
                id="category-desc-ar"
                rows={2}
                maxLength={400}
                placeholder="وصف اختياري"
                value={descriptionAr}
                onChange={(e) => setDescriptionAr(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                dir="rtl"
                lang="ar"
              />
            </label>
            <label className="block space-y-1" htmlFor="category-desc-ku">
              <span className="text-xs font-semibold text-[#1D1D1D]">Kurdish Description</span>
              <textarea
                id="category-desc-ku"
                rows={2}
                maxLength={400}
                placeholder="وەسفی کوردی (ئارەزوومەندانە)"
                value={descriptionKu}
                onChange={(e) => setDescriptionKu(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                dir="rtl"
                lang="ku"
              />
            </label>
            <label className="block space-y-1" htmlFor="category-desc-en">
              <span className="text-xs font-semibold text-[#1D1D1D]">English Description</span>
              <textarea
                id="category-desc-en"
                rows={2}
                maxLength={400}
                placeholder="Optional description"
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                dir="ltr"
                lang="en"
              />
            </label>
          </div>

          <label className="block space-y-1 sm:max-w-[12rem]" htmlFor="category-order">
            <span className="text-xs font-semibold text-[#1D1D1D]">Display Order</span>
            <input
              id="category-order"
              type="number"
              step={1}
              inputMode="numeric"
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
              dir="ltr"
            />
            <span className="block text-[11px] text-[#525252]">Lower numbers appear first.</span>
          </label>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold hover:bg-[#E5AC00] disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Category'}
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
              Loading categories...
            </p>
          ) : items.length === 0 ? (
            <p className="p-5 text-sm text-[#525252]">
              No categories saved yet. Use the form to add the first category.
            </p>
          ) : (
            <ul className="divide-y divide-[#E5E5E0]">
              {items.map((c) => {
                const isEditing = editingId === c.id;
                const isDeleting = deletingId === c.id;
                return (
                  <li
                    key={c.id}
                    className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isEditing ? 'bg-[#FFF8E1]' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#1D1D1D] break-words">
                        <span dir="ltr" lang="en">{c.nameEn}</span>
                      </div>
                      <div className="text-xs text-[#1D1D1D] mt-0.5 break-words">
                        <span dir="rtl" lang="ar">{c.nameAr}</span>
                        <span className="text-[#525252]"> · </span>
                        <span dir="rtl" lang="ku">{c.nameKu}</span>
                      </div>
                      <div className="text-xs text-[#525252] tabular-nums mt-0.5 break-all">
                        slug: {c.slug} · order: {c.order}
                        {c.id !== c.slug ? ` · id: ${c.id}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E5E5E0] bg-white text-[#1D1D1D] hover:bg-[#FAF9F6] disabled:opacity-50"
                        aria-label={`Edit category ${c.nameEn}`}
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(c)}
                        disabled={isDeleting}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E5E5E0] bg-white text-[#525252] hover:text-red-700 hover:border-red-300 disabled:opacity-50"
                        aria-label={`Delete category ${c.nameEn}`}
                        title="Delete (checks for referenced content first)"
                      >
                        <Trash2 size={14} />
                        <span>{isDeleting ? 'Checking...' : 'Delete'}</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function SourcesAdminTab() {
  const [items, setItems] = useState<ScientificSourceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCreatedAt, setEditingCreatedAt] =
    useState<ScientificSourceRecord['createdAt']>(null);
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [url, setUrl] = useState('');
  const [publishedDate, setPublishedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');
  const [blockedRefs, setBlockedRefs] = useState<{
    title: string;
    refs: ContentReference[];
  } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    setLoading(true);
    try {
      setItems(await fetchSources());
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'sources'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setEditingCreatedAt(null);
    setTitle('');
    setOrganization('');
    setUrl('');
    setPublishedDate('');
    setNotes('');
  };

  const startEdit = (source: ScientificSourceRecord) => {
    setEditingId(source.id);
    setEditingCreatedAt(source.createdAt);
    setTitle(source.title || '');
    setOrganization(source.organization || '');
    setUrl(source.url || '');
    setPublishedDate(source.publishedDate || '');
    setNotes(source.notes || '');
    setStatusMsg('');
    setBlockedRefs(null);
    scrollFormIntoViewOnMobile(formRef.current);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    setBlockedRefs(null);

    const cleanTitle = title.trim();
    const cleanOrganization = organization.trim();
    const cleanUrl = url.trim();
    const cleanDate = publishedDate.trim();
    const cleanNotes = notes.trim();

    if (cleanTitle.length < 2 || cleanTitle.length > 300) {
      showStatus('error', 'Source title must be between 2 and 300 characters.');
      return;
    }
    if (cleanOrganization.length < 2 || cleanOrganization.length > 200) {
      showStatus('error', 'Organization / journal must be between 2 and 200 characters.');
      return;
    }
    if (cleanUrl.length < 8 || cleanUrl.length > 500 || /\s/.test(cleanUrl)) {
      showStatus('error', 'Source URL must be a valid https:// URL (8–500 characters, no spaces).');
      return;
    }
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(cleanUrl);
    } catch {
      showStatus('error', 'Source URL must be a valid https:// URL.');
      return;
    }
    if (parsedUrl.protocol !== 'https:' || !cleanUrl.startsWith('https://')) {
      showStatus('error', 'Source URL must begin with https://');
      return;
    }
    if (cleanDate.length > 40) {
      showStatus('error', 'Publication date must be 40 characters or fewer.');
      return;
    }
    if (cleanNotes.length > 600) {
      showStatus('error', 'Notes / description must be 600 characters or fewer.');
      return;
    }

    const isUpdate = Boolean(editingId);
    const targetId = editingId || makeSafeId('src');
    const payload = {
      title: cleanTitle,
      organization: cleanOrganization,
      url: cleanUrl,
      publishedDate: cleanDate,
      notes: cleanNotes,
    };

    setSaving(true);
    try {
      if (isUpdate && editingId) {
        // Strictly matches sources update affectedKeys().hasOnly(...) in firestore.rules.
        // Never send createdAt; it is immutable.
        await updateDoc(doc(db, 'sources', editingId), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'sources', targetId), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      resetForm();
      await load();
      showStatus(
        'success',
        isUpdate ? 'Scientific source updated successfully.' : 'Scientific source saved successfully.'
      );
    } catch (err) {
      showStatus(
        'error',
        reportFirestoreError(
          err,
          isUpdate ? OperationType.UPDATE : OperationType.CREATE,
          `sources/${targetId}`
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (source: ScientificSourceRecord) => {
    setStatusMsg('');
    setBlockedRefs(null);
    setDeletingId(source.id);
    try {
      let refs: ContentReference[];
      try {
        refs = await findSourceReferences(source.id);
      } catch (err) {
        showStatus('error', reportFirestoreError(err, OperationType.LIST, 'sources'));
        return;
      }
      if (refs.length > 0) {
        setBlockedRefs({
          title: `Referenced content blocking deletion of source "${source.title}":`,
          refs,
        });
        showStatus(
          'error',
          `Cannot delete source "${source.title}" because it is referenced by ${refs.length} content item(s).`
        );
        return;
      }

      const confirmed = window.confirm(
        `Delete scientific source "${source.title}" permanently? This action cannot be undone.`
      );
      if (!confirmed) return;

      await deleteDocByPath('sources', source.id);
      if (editingId === source.id) resetForm();
      await load();
      showStatus('success', 'Scientific source deleted.');
    } catch (err) {
      showStatus(
        'error',
        reportFirestoreError(err, OperationType.DELETE, `sources/${source.id}`)
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <StatusBanner type={statusType} message={statusMsg} />
      {blockedRefs && (
        <BlockedReferences
          title={blockedRefs.title}
          refs={blockedRefs.refs}
          onDismiss={() => setBlockedRefs(null)}
        />
      )}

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
                {editingId ? 'Edit Scientific Source' : 'Add Scientific Source'}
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

          <label className="block space-y-1" htmlFor="source-title">
            <span className="text-xs font-semibold text-[#1D1D1D]">Source Title *</span>
            <input
              id="source-title"
              type="text"
              required
              aria-required="true"
              maxLength={300}
              placeholder="Source title (any language)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
            />
          </label>

          <label className="block space-y-1" htmlFor="source-organization">
            <span className="text-xs font-semibold text-[#1D1D1D]">Organization / Journal *</span>
            <input
              id="source-organization"
              type="text"
              required
              aria-required="true"
              maxLength={200}
              placeholder="e.g. FAO"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
            />
          </label>

          <label className="block space-y-1" htmlFor="source-url">
            <span className="text-xs font-semibold text-[#1D1D1D]">Source URL (https://) *</span>
            <input
              id="source-url"
              type="url"
              required
              aria-required="true"
              maxLength={500}
              placeholder="https://..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
              dir="ltr"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
          </label>

          <label className="block space-y-1 sm:max-w-[16rem]" htmlFor="source-published-date">
            <span className="text-xs font-semibold text-[#1D1D1D]">Publication Date</span>
            <input
              id="source-published-date"
              type="text"
              maxLength={40}
              placeholder="e.g. 2024"
              value={publishedDate}
              onChange={(e) => setPublishedDate(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
              dir="ltr"
            />
          </label>

          <label className="block space-y-1" htmlFor="source-notes">
            <span className="text-xs font-semibold text-[#1D1D1D]">
              Notes / Description <span className="font-normal text-[#525252]">(Arabic, Kurdish, or English)</span>
            </span>
            <textarea
              id="source-notes"
              rows={3}
              maxLength={600}
              placeholder="Optional notes or description in any language"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
            />
            <span className="block text-[11px] text-[#525252] leading-relaxed">
              The sources schema uses one free-text field (up to 600 characters), so Arabic,
              Kurdish, and English text can be written here without changing stored fields.
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold hover:bg-[#E5AC00] disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Source'}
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
              Loading scientific sources...
            </p>
          ) : items.length === 0 ? (
            <p className="p-5 text-sm text-[#525252]">
              No scientific sources saved yet. Use the form to add the first source.
            </p>
          ) : (
            <ul className="divide-y divide-[#E5E5E0]">
              {items.map((s) => {
                const isEditing = editingId === s.id;
                const isDeleting = deletingId === s.id;
                return (
                  <li
                    key={s.id}
                    className={`p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                      isEditing ? 'bg-[#FFF8E1]' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#1D1D1D] break-words">
                        {s.title}
                      </div>
                      <div className="text-xs text-[#525252] break-words">
                        {s.organization}
                        {s.publishedDate ? ` · ${s.publishedDate}` : ''}
                      </div>
                      {s.notes && (
                        <p className="text-xs text-[#525252] mt-1 leading-relaxed break-words line-clamp-2">
                          {s.notes}
                        </p>
                      )}
                      {s.url && s.url.startsWith('https://') ? (
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs underline text-[#525252] break-all"
                          dir="ltr"
                        >
                          {s.url}
                        </a>
                      ) : (
                        <span className="text-xs text-[#525252] break-all" dir="ltr">
                          {s.url || '—'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(s)}
                        disabled={saving}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E5E5E0] bg-white text-[#1D1D1D] hover:bg-[#FAF9F6] disabled:opacity-50"
                        aria-label={`Edit source ${s.title}`}
                      >
                        <Edit3 size={14} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(s)}
                        disabled={isDeleting}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E5E5E0] bg-white text-[#525252] hover:text-red-700 hover:border-red-300 disabled:opacity-50"
                        aria-label={`Delete source ${s.title}`}
                        title="Delete (checks for linked articles and entries first)"
                      >
                        <Trash2 size={14} />
                        <span>{isDeleting ? 'Checking...' : 'Delete'}</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
