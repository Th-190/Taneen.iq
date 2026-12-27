import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { OperationType, db, reportFirestoreError } from '../../firebase';
import {
  deleteDocByPath,
  fetchCategories,
  fetchSources,
  makeSafeId,
} from '../../data/firestoreService';
import type { CategoryRecord, ScientificSourceRecord } from '../../types';

export function CategoriesAdminTab() {
  const [items, setItems] = useState<CategoryRecord[]>([]);
  const [slug, setSlug] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [nameKu, setNameKu] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [order, setOrder] = useState(1);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    try {
      setItems(await fetchCategories());
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'categories'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');
    if (cleanSlug.length < 2) {
      showStatus('error', 'Slug must be at least 2 lowercase letters, numbers, or hyphens.');
      return;
    }
    if (!nameAr.trim() || !nameKu.trim() || !nameEn.trim()) {
      showStatus('error', 'Arabic, Kurdish, and English names are all required.');
      return;
    }

    setSaving(true);
    setStatusMsg('');
    const id = cleanSlug;
    try {
      await setDoc(doc(db, 'categories', id), {
        slug: cleanSlug,
        nameAr: nameAr.trim().slice(0, 120),
        nameKu: nameKu.trim().slice(0, 120),
        nameEn: nameEn.trim().slice(0, 120),
        descriptionAr: '',
        descriptionKu: '',
        descriptionEn: '',
        order: Number(order) || 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSlug('');
      setNameAr('');
      setNameKu('');
      setNameEn('');
      await load();
      showStatus('success', 'Category saved successfully.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.CREATE, `categories/${id}`));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDocByPath('categories', id);
      await load();
      showStatus('success', 'Category deleted.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.DELETE, `categories/${id}`));
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6 border border-[#E5E5E0] divide-y divide-[#E5E5E0] bg-white">
        {items.length === 0 ? (
          <p className="p-5 text-sm text-[#525252]">No categories saved yet.</p>
        ) : (
          items.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-[#1D1D1D]">
                  {c.nameEn} · {c.nameAr} · {c.nameKu}
                </div>
                <div className="text-xs text-[#525252] tabular-nums">
                  slug: {c.slug} · order: {c.order}
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleDelete(c.id)}
                className="p-1.5 text-[#525252] hover:text-red-700"
                aria-label="Delete category"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleAdd} className="lg:col-span-6 border border-[#E5E5E0] bg-[#FAF9F6] p-6 space-y-4">
        <h3 className="text-base font-bold text-[#1D1D1D]">Add Category</h3>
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
          placeholder="slug (e.g. pollination)"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
          dir="ltr"
        />
        <input
          type="text"
          required
          placeholder="Arabic Name"
          value={nameAr}
          onChange={(e) => setNameAr(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
          dir="rtl"
        />
        <input
          type="text"
          required
          placeholder="Kurdish Name"
          value={nameKu}
          onChange={(e) => setNameKu(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
          dir="rtl"
        />
        <input
          type="text"
          required
          placeholder="English Name"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
          dir="ltr"
        />
        <input
          type="number"
          value={order}
          onChange={(e) => setOrder(Number(e.target.value))}
          className="w-32 px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
        />
        <div>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Category'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function SourcesAdminTab() {
  const [items, setItems] = useState<ScientificSourceRecord[]>([]);
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [url, setUrl] = useState('');
  const [publishedDate, setPublishedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error'>('success');

  const showStatus = (type: 'success' | 'error', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    try {
      setItems(await fetchSources());
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'sources'));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl.startsWith('https://')) {
      showStatus('error', 'Source URL must begin with https://');
      return;
    }
    if (title.trim().length < 2 || organization.trim().length < 2) {
      showStatus('error', 'Title and organization must be at least 2 characters.');
      return;
    }

    setSaving(true);
    setStatusMsg('');
    const id = makeSafeId('src');
    try {
      await setDoc(doc(db, 'sources', id), {
        title: title.trim().slice(0, 300),
        organization: organization.trim().slice(0, 200),
        url: cleanUrl.slice(0, 500),
        publishedDate: publishedDate.trim().slice(0, 40),
        notes: notes.trim().slice(0, 600),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setOrganization('');
      setUrl('');
      setPublishedDate('');
      setNotes('');
      await load();
      showStatus('success', 'Scientific source saved successfully.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.CREATE, `sources/${id}`));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDocByPath('sources', id);
      await load();
      showStatus('success', 'Scientific source deleted.');
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.DELETE, `sources/${id}`));
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6 border border-[#E5E5E0] divide-y divide-[#E5E5E0] bg-white">
        {items.length === 0 ? (
          <p className="p-5 text-sm text-[#525252]">No scientific sources saved yet.</p>
        ) : (
          items.map((s) => (
            <div key={s.id} className="p-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#1D1D1D]">{s.title}</div>
                <div className="text-xs text-[#525252]">
                  {s.organization} {s.publishedDate ? `· ${s.publishedDate}` : ''}
                </div>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs underline text-[#525252] break-all"
                >
                  {s.url}
                </a>
              </div>
              <button
                type="button"
                onClick={() => void handleDelete(s.id)}
                className="p-1.5 text-[#525252] hover:text-red-700"
                aria-label="Delete source"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleAdd} className="lg:col-span-6 border border-[#E5E5E0] bg-[#FAF9F6] p-6 space-y-4">
        <h3 className="text-base font-bold text-[#1D1D1D]">Add Scientific Source</h3>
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
          placeholder="Source Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
        />
        <input
          type="text"
          required
          placeholder="Organization / Journal (e.g. FAO)"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
        />
        <input
          type="url"
          required
          placeholder="https://..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
          dir="ltr"
        />
        <input
          type="text"
          placeholder="Publication Date (e.g. 2024)"
          value={publishedDate}
          onChange={(e) => setPublishedDate(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
        />
        <textarea
          rows={2}
          placeholder="Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0]"
        />
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Source'}
        </button>
      </form>
    </div>
  );
}
