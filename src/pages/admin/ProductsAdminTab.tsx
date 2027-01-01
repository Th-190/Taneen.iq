import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { MediaAssetPickerModal } from '../../components/admin/MediaAssetPickerModal';
import { EditorialImage } from '../../components/EditorialImage';
import { BEE_PRODUCTS_DATA, type ProductStaticEntry } from '../../data/editorialContent';
import { deleteDocByPath, fetchAllProductsAdmin } from '../../data/firestoreService';
import { OperationType, db, reportFirestoreError } from '../../firebase';
import type {
  BeeProductRecord,
  Locale,
  ProductSectionItem,
  ProductTranslation,
} from '../../types';

const LOCALES: Locale[] = ['ar', 'ku', 'en'];
const MAX_SECTIONS = 12;

const LOCALE_LABELS: Record<Locale, string> = {
  ar: 'Arabic (AR)',
  ku: 'Kurdish (KU)',
  en: 'English (EN)',
};

const emptyTrans = (): ProductTranslation => ({
  name: '',
  subtitle: '',
  summary: '',
  sections: [],
  scientificNote: '',
});

const emptyTranslations = (): Record<Locale, ProductTranslation> => ({
  ar: emptyTrans(),
  ku: emptyTrans(),
  en: emptyTrans(),
});

function normalizeTranslation(t: ProductTranslation | undefined): ProductTranslation {
  if (!t) return emptyTrans();
  return {
    name: typeof t.name === 'string' ? t.name : '',
    subtitle: typeof t.subtitle === 'string' ? t.subtitle : '',
    summary: typeof t.summary === 'string' ? t.summary : '',
    sections: Array.isArray(t.sections)
      ? t.sections.slice(0, MAX_SECTIONS).map((s) => ({
          heading: typeof s?.heading === 'string' ? s.heading : '',
          body: typeof s?.body === 'string' ? s.body : '',
        }))
      : [],
    scientificNote: typeof t.scientificNote === 'string' ? t.scientificNote : '',
  };
}

function translationsFromStatic(entry: ProductStaticEntry): Record<Locale, ProductTranslation> {
  const build = (locale: Locale): ProductTranslation => ({
    name: entry.name[locale] || '',
    subtitle: entry.subtitle[locale] || '',
    summary: entry.summary[locale] || '',
    sections: entry.sections.map((section) => ({
      heading: section.heading[locale] || '',
      body: section.body[locale] || '',
    })),
    scientificNote: entry.safetyNote[locale] || '',
  });
  return { ar: build('ar'), ku: build('ku'), en: build('en') };
}

function formatTimestamp(ts: BeeProductRecord['updatedAt']): string {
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

function productLabel(product: BeeProductRecord): string {
  return (
    product.en?.name?.trim() ||
    product.ar?.name?.trim() ||
    product.ku?.name?.trim() ||
    product.slug ||
    product.id
  );
}

function scrollFormIntoViewOnMobile(el: HTMLElement | null) {
  if (!el || typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
  if (!window.matchMedia('(max-width: 1023px)').matches) return;
  if (typeof el.scrollIntoView === 'function') {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function StatusBanner({
  type,
  message,
}: {
  type: 'success' | 'error' | 'info';
  message: string;
}) {
  if (!message) return null;
  const styles =
    type === 'error'
      ? 'bg-red-50 border-red-300 text-red-800'
      : type === 'info'
        ? 'bg-white border-[#E5E5E0] text-[#1D1D1D]'
        : 'bg-green-50 border-green-300 text-green-800';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`text-xs font-semibold p-3 border break-words ${styles}`}
    >
      {message}
    </div>
  );
}

export function ProductsAdminTab() {
  const [products, setProducts] = useState<BeeProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeLang, setActiveLang] = useState<Locale>('ar');
  const [previewLocale, setPreviewLocale] = useState<Locale>('ar');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusType, setStatusType] = useState<'success' | 'error' | 'info'>('success');

  const [slug, setSlug] = useState('');
  const [orderInput, setOrderInput] = useState('1');
  const [coverImage, setCoverImage] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  const [translations, setTranslations] = useState<Record<Locale, ProductTranslation>>(
    emptyTranslations
  );

  const formRef = useRef<HTMLFormElement>(null);

  const showStatus = (type: 'success' | 'error' | 'info', msg: string) => {
    setStatusType(type);
    setStatusMsg(msg);
  };

  const load = async () => {
    setLoading(true);
    try {
      setProducts(await fetchAllProductsAdmin(100));
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.LIST, 'products'));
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
    setOrderInput(String(products.length + 1));
    setCoverImage('');
    setIsPublished(false);
    setTranslations(emptyTranslations());
    setPreviewOpen(false);
    setPickerOpen(false);
  };

  const startEdit = (product: BeeProductRecord) => {
    setEditingId(product.id);
    setSlug(product.slug || product.id);
    setOrderInput(String(Number.isFinite(product.order) ? product.order : 1));
    setCoverImage(product.coverImage || '');
    setIsPublished(Boolean(product.isPublished));
    setTranslations({
      ar: normalizeTranslation(product.ar),
      ku: normalizeTranslation(product.ku),
      en: normalizeTranslation(product.en),
    });
    setStatusMsg('');
    setPreviewOpen(false);
    setPickerOpen(false);
    scrollFormIntoViewOnMobile(formRef.current);
  };

  const startFromStatic = (entry: ProductStaticEntry, index: number) => {
    setEditingId(null);
    setSlug(entry.slug);
    setOrderInput(String(index + 1));
    setCoverImage(entry.image || '');
    setIsPublished(false);
    setTranslations(translationsFromStatic(entry));
    setActiveLang('ar');
    setPreviewLocale('ar');
    setPreviewOpen(false);
    setPickerOpen(false);
    showStatus(
      'info',
      `Loaded the built-in "${entry.name.en}" content into the form as a new draft override. Review each language, then save the draft or publish when ready.`
    );
    scrollFormIntoViewOnMobile(formRef.current);
  };

  const updateTranslation = (
    locale: Locale,
    updater: (current: ProductTranslation) => ProductTranslation
  ) => {
    setTranslations((prev) => ({ ...prev, [locale]: updater(prev[locale]) }));
  };

  const updateField = (
    field: 'name' | 'subtitle' | 'summary' | 'scientificNote',
    value: string
  ) => {
    updateTranslation(activeLang, (current) => ({ ...current, [field]: value }));
  };

  const addSection = () => {
    updateTranslation(activeLang, (current) =>
      current.sections.length >= MAX_SECTIONS
        ? current
        : { ...current, sections: [...current.sections, { heading: '', body: '' }] }
    );
  };

  const updateSection = (index: number, field: keyof ProductSectionItem, value: string) => {
    updateTranslation(activeLang, (current) => ({
      ...current,
      sections: current.sections.map((section, idx) =>
        idx === index ? { ...section, [field]: value } : section
      ),
    }));
  };

  const removeSection = (index: number) => {
    updateTranslation(activeLang, (current) => ({
      ...current,
      sections: current.sections.filter((_, idx) => idx !== index),
    }));
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    updateTranslation(activeLang, (current) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= current.sections.length) return current;
      const next = [...current.sections];
      const [moved] = next.splice(index, 1);
      next.splice(nextIndex, 0, moved);
      return { ...current, sections: next };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setStatusMsg('');

    const cleanSlug = editingId
      ? slug.trim().toLowerCase()
      : slug
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, '');

    if (!/^[a-z0-9-]{2,80}$/.test(cleanSlug)) {
      showStatus('error', 'Slug must be 2–80 lowercase English letters, numbers, or hyphens.');
      return;
    }

    if (!editingId && products.some((p) => p.id === cleanSlug || p.slug === cleanSlug)) {
      showStatus(
        'error',
        `A Firestore bee product with the slug "${cleanSlug}" already exists. Edit that entry instead or choose a different slug.`
      );
      return;
    }

    const rawOrder = orderInput.trim();
    const parsedOrder = Number(rawOrder);
    if (!rawOrder || !Number.isFinite(parsedOrder)) {
      showStatus('error', 'Sort order must be a valid number (lower numbers appear first).');
      return;
    }

    const cleanCover = coverImage.trim();
    if (cleanCover.length > 500) {
      showStatus('error', 'Cover image URL must be 500 characters or fewer.');
      return;
    }
    if (
      cleanCover &&
      !cleanCover.startsWith('https://') &&
      !cleanCover.startsWith('/src/assets/')
    ) {
      showStatus('error', 'Cover image URL must start with https:// or /src/assets/.');
      return;
    }

    const cleanTranslations = {} as Record<Locale, ProductTranslation>;
    for (const locale of LOCALES) {
      const tr = translations[locale];
      const label = LOCALE_LABELS[locale];

      const name = tr.name.trim();
      if (!name) {
        showStatus('error', `${label} name is required (1–150 characters).`);
        return;
      }
      if (name.length > 150) {
        showStatus('error', `${label} name must be 150 characters or fewer.`);
        return;
      }

      const subtitle = tr.subtitle.trim();
      if (subtitle.length > 250) {
        showStatus('error', `${label} subtitle must be 250 characters or fewer.`);
        return;
      }

      const summary = tr.summary.trim();
      if (summary.length > 1000) {
        showStatus('error', `${label} summary must be 1000 characters or fewer.`);
        return;
      }

      if (tr.sections.length > MAX_SECTIONS) {
        showStatus('error', `${label} can include at most ${MAX_SECTIONS} sections.`);
        return;
      }

      const cleanSections: ProductSectionItem[] = [];
      for (let i = 0; i < tr.sections.length; i += 1) {
        const heading = tr.sections[i].heading.trim();
        const body = tr.sections[i].body.trim();
        if (!heading && !body) continue;
        if (!heading) {
          showStatus('error', `${label} section ${i + 1}: heading is required.`);
          return;
        }
        if (heading.length > 200) {
          showStatus('error', `${label} section ${i + 1}: heading must be 200 characters or fewer.`);
          return;
        }
        if (body.length > 5000) {
          showStatus('error', `${label} section ${i + 1}: body must be 5000 characters or fewer.`);
          return;
        }
        cleanSections.push({ heading, body });
      }

      const scientificNote = tr.scientificNote.trim();
      if (scientificNote.length > 1000) {
        showStatus(
          'error',
          `${label} scientific/safety note must be 1000 characters or fewer.`
        );
        return;
      }

      cleanTranslations[locale] = {
        name,
        subtitle,
        summary,
        sections: cleanSections,
        scientificNote,
      };
    }

    setSaving(true);
    const targetId = editingId || cleanSlug;
    const wasEditing = Boolean(editingId);
    const wasPublished = isPublished;

    try {
      const payload = {
        slug: cleanSlug,
        order: parsedOrder,
        coverImage: cleanCover,
        isPublished,
        ar: cleanTranslations.ar,
        ku: cleanTranslations.ku,
        en: cleanTranslations.en,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), payload);
      } else {
        await setDoc(doc(db, 'products', targetId), payload);
      }

      resetForm();
      await load();
      showStatus(
        'success',
        wasEditing
          ? 'Bee product updated successfully.'
          : wasPublished
            ? 'Bee product created and published.'
            : 'Bee product saved as a draft (not visible on public pages until published).'
      );
    } catch (err) {
      showStatus(
        'error',
        reportFirestoreError(
          err,
          wasEditing ? OperationType.UPDATE : OperationType.CREATE,
          `products/${targetId}`
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (product: BeeProductRecord) => {
    if (togglingId || deletingId) return;
    setStatusMsg('');
    setTogglingId(product.id);
    const nextPublished = !product.isPublished;
    const label = productLabel(product);
    try {
      await updateDoc(doc(db, 'products', product.id), {
        isPublished: nextPublished,
        updatedAt: serverTimestamp(),
      });
      if (editingId === product.id) setIsPublished(nextPublished);
      await load();
      showStatus(
        'success',
        nextPublished
          ? `"${label}" is now published and will appear on the public Bee Products page.`
          : `"${label}" was unpublished. Built-in reference content stays visible for standard product slugs, while custom unpublished entries are hidden from visitors.`
      );
    } catch (err) {
      showStatus('error', reportFirestoreError(err, OperationType.UPDATE, `products/${product.id}`));
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (product: BeeProductRecord) => {
    if (deletingId || togglingId) return;
    setStatusMsg('');
    const label = productLabel(product);
    const isBuiltInSlug = BEE_PRODUCTS_DATA.some((entry) => entry.slug === product.slug);
    const confirmation = isBuiltInSlug
      ? `Delete the Firestore override "${label}" (${product.id})? The public page will fall back to the built-in static content for "${product.slug}". This cannot be undone.`
      : `Delete bee product "${label}" (${product.id}) permanently? It will disappear from the public page and this cannot be undone.`;
    if (!window.confirm(confirmation)) return;

    setDeletingId(product.id);
    try {
      await deleteDocByPath('products', product.id);
      if (editingId === product.id) resetForm();
      await load();
      showStatus('success', 'Bee product deleted.');
    } catch (err) {
      showStatus(
        'error',
        reportFirestoreError(err, OperationType.DELETE, `products/${product.id}`)
      );
    } finally {
      setDeletingId(null);
    }
  };

  const editingRecord = editingId
    ? products.find((product) => product.id === editingId) || null
    : null;

  const firestoreSlugs = new Set<string>();
  for (const product of products) {
    firestoreSlugs.add(product.id);
    if (product.slug) firestoreSlugs.add(product.slug);
  }
  const missingStaticEntries = BEE_PRODUCTS_DATA.filter(
    (entry) => !firestoreSlugs.has(entry.slug)
  );

  const currentT = translations[activeLang];
  const inputDir = activeLang === 'en' ? 'ltr' : 'rtl';

  const previewTrans = translations[previewLocale];
  const previewDir = previewLocale === 'en' ? 'ltr' : 'rtl';
  const previewName = previewTrans.name.trim() || '(Untitled product preview)';
  const previewSubtitle = previewTrans.subtitle.trim();
  const previewSummary = previewTrans.summary.trim();
  const previewSections = previewTrans.sections
    .map((section) => ({ heading: section.heading.trim(), body: section.body.trim() }))
    .filter((section) => section.heading || section.body);
  const previewNote = previewTrans.scientificNote.trim();
  const previewCover = coverImage.trim();

  return (
    <div className="space-y-4">
      <StatusBanner type={statusType} message={statusMsg} />

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Product Editor Form (first on mobile) */}
        <form
          ref={formRef}
          onSubmit={handleSave}
          noValidate
          className="order-1 lg:order-2 lg:col-span-7 border border-[#E5E5E0] bg-[#FAF9F6] p-4 sm:p-6 space-y-4 scroll-mt-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E5E0] pb-3">
            <div>
              <h3 className="text-base font-bold text-[#1D1D1D]">
                {editingId ? 'Edit Bee Product' : 'Add Bee Product'}
              </h3>
              {editingId && (
                <p className="text-[11px] text-[#525252] tabular-nums mt-1">
                  Document ID <span className="font-mono" dir="ltr">{editingId}</span> is immutable
                  {editingRecord && ` · Last updated: ${formatTimestamp(editingRecord.updatedAt)}`}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPreviewOpen((open) => !open)}
                aria-expanded={previewOpen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border border-[#1D1D1D] bg-white text-[#1D1D1D] hover:bg-[#F3F2ED]"
              >
                {previewOpen ? <EyeOff size={14} /> : <Eye size={14} />}
                {previewOpen ? 'Hide preview' : 'Preview draft'}
              </button>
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
          </div>

          <div className="border border-[#E5E5E0] bg-white p-3 text-[11px] text-[#525252] leading-relaxed space-y-1">
            <p>
              Educational encyclopedia CMS only. Commercial sales functionality is intentionally
              out of scope for bee products.
            </p>
            <p>
              Present verified scientific information accurately, distinguish established science
              from traditional uses, preserve source attribution, and never include medical
              treatment or guaranteed-benefit claims.
            </p>
          </div>

          <div className="grid sm:grid-cols-12 gap-3">
            <label className="sm:col-span-6 block space-y-1" htmlFor="product-slug">
              <span className="text-xs font-semibold text-[#1D1D1D]">
                Slug *{' '}
                <span className="font-normal text-[#525252]">
                  (public URL: /bee-products/&lt;slug&gt;)
                </span>
              </span>
              <input
                id="product-slug"
                type="text"
                required
                aria-required="true"
                maxLength={80}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                disabled={Boolean(editingId)}
                placeholder="e.g. beeswax"
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none disabled:bg-[#F3F2ED] disabled:text-[#525252]"
                dir="ltr"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
            </label>
            <label className="sm:col-span-3 block space-y-1" htmlFor="product-order">
              <span className="text-xs font-semibold text-[#1D1D1D]">Sort order *</span>
              <input
                id="product-order"
                type="number"
                step="any"
                inputMode="decimal"
                required
                aria-required="true"
                value={orderInput}
                onChange={(e) => setOrderInput(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                dir="ltr"
              />
            </label>
            <label className="sm:col-span-3 block space-y-1" htmlFor="product-status">
              <span className="text-xs font-semibold text-[#1D1D1D]">Publication status</span>
              <select
                id="product-status"
                value={isPublished ? 'published' : 'draft'}
                onChange={(e) => setIsPublished(e.target.value === 'published')}
                className="w-full px-2.5 py-2.5 text-xs bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
              >
                <option value="draft">Draft (hidden from public)</option>
                <option value="published">Published (live on public page)</option>
              </select>
            </label>
          </div>

          <p className="text-[11px] text-[#525252] leading-relaxed">
            {editingId
              ? 'The document ID is immutable. The slug drives the public URL; delete and recreate an entry only if a slug must change (built-in slugs fall back to static content).'
              : 'The slug becomes the permanent Firestore document ID and cannot be changed after creation. Use lowercase English letters, numbers, and hyphens (2–80 characters).'}
          </p>

          <div className="space-y-2">
            <label className="block space-y-1" htmlFor="product-cover">
              <span className="text-xs font-semibold text-[#1D1D1D]">
                Cover image URL{' '}
                <span className="font-normal text-[#525252]">
                  (https:// or /src/assets/..., optional)
                </span>
              </span>
              <div className="flex gap-2">
                <input
                  id="product-cover"
                  type="text"
                  maxLength={500}
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="Select from Media Library or upload a new image"
                  className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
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
            <p className="text-[11px] text-[#525252] leading-relaxed">
              Pick an existing public image or upload a new one from the Media Library picker.
              Leave blank to show the built-in placeholder / fallback image. Only one cover image is
              supported by the current schema.
            </p>
            {previewCover &&
              (previewCover.startsWith('https://') || previewCover.startsWith('/src/assets/')) && (
                <div className="w-40 h-28 border border-[#E5E5E0] bg-[#F3F2ED] overflow-hidden">
                  <img
                    src={previewCover}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E0] pb-2">
              <span className="text-xs font-bold text-[#1D1D1D]">
                Multilingual educational content
              </span>
              <div role="tablist" aria-label="Product content language" className="flex gap-1.5">
                {LOCALES.map((locale) => {
                  const selected = activeLang === locale;
                  const hasName = Boolean(translations[locale].name.trim());
                  return (
                    <button
                      key={locale}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveLang(locale)}
                      className={`px-3 py-1.5 text-[11px] font-bold border transition-colors ${
                        selected
                          ? 'bg-[#1D1D1D] text-white border-[#1D1D1D]'
                          : 'bg-white text-[#525252] border-[#E5E5E0] hover:text-[#1D1D1D]'
                      }`}
                    >
                      {LOCALE_LABELS[locale]}
                      {hasName ? ' •' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-12 gap-3">
              <label className="sm:col-span-7 block space-y-1" htmlFor="product-name">
                <span className="text-xs font-semibold text-[#1D1D1D]">
                  Name * ({currentT.name.length}/150)
                </span>
                <input
                  id="product-name"
                  type="text"
                  maxLength={150}
                  value={currentT.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  lang={activeLang}
                  dir={inputDir}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                />
              </label>
              <label className="sm:col-span-5 block space-y-1" htmlFor="product-subtitle">
                <span className="text-xs font-semibold text-[#1D1D1D]">
                  Short subtitle ({currentT.subtitle.length}/250)
                </span>
                <input
                  id="product-subtitle"
                  type="text"
                  maxLength={250}
                  value={currentT.subtitle}
                  onChange={(e) => updateField('subtitle', e.target.value)}
                  lang={activeLang}
                  dir={inputDir}
                  className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1" htmlFor="product-summary">
              <span className="text-xs font-semibold text-[#1D1D1D]">
                Summary intro ({currentT.summary.length}/1000)
              </span>
              <textarea
                id="product-summary"
                rows={3}
                maxLength={1000}
                value={currentT.summary}
                onChange={(e) => updateField('summary', e.target.value)}
                lang={activeLang}
                dir={inputDir}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none resize-y"
              />
            </label>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1D1D1D]">
                  Educational sections ({currentT.sections.length}/{MAX_SECTIONS})
                </span>
                <button
                  type="button"
                  onClick={addSection}
                  disabled={currentT.sections.length >= MAX_SECTIONS}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold border border-[#1D1D1D] bg-white text-[#1D1D1D] hover:bg-[#F3F2ED] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Plus size={12} /> Add section
                </button>
              </div>
              <p className="text-[11px] text-[#525252] leading-relaxed">
                Structure content by topic: composition, how bees produce or collect it, role in the
                hive, documented uses vs. traditional uses, and a references/sources section. Up to{' '}
                {MAX_SECTIONS} sections per language, each with a required heading.
              </p>

              {currentT.sections.length === 0 ? (
                <p className="border border-dashed border-[#D4D4CE] bg-white p-3 text-[11px] text-[#525252]">
                  No sections yet for {LOCALE_LABELS[activeLang]}. Use “Add section” to add
                  headings and detailed educational content.
                </p>
              ) : (
                <div className="space-y-3">
                  {currentT.sections.map((section, idx) => (
                    <div
                      key={idx}
                      className="border border-[#E5E5E0] bg-white p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#525252]">
                          Section {idx + 1} · {LOCALE_LABELS[activeLang]}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move section ${idx + 1} up`}
                            className="p-1.5 border border-[#E5E5E0] text-[#525252] hover:text-[#1D1D1D] disabled:opacity-40"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === currentT.sections.length - 1}
                            aria-label={`Move section ${idx + 1} down`}
                            className="p-1.5 border border-[#E5E5E0] text-[#525252] hover:text-[#1D1D1D] disabled:opacity-40"
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(idx)}
                            aria-label={`Remove section ${idx + 1}`}
                            className="p-1.5 border border-[#E5E5E0] text-[#525252] hover:text-red-700"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold text-[#1D1D1D]">
                          Heading * ({section.heading.length}/200)
                        </span>
                        <input
                          type="text"
                          maxLength={200}
                          value={section.heading}
                          onChange={(e) => updateSection(idx, 'heading', e.target.value)}
                          lang={activeLang}
                          dir={inputDir}
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold text-[#1D1D1D]">
                          Body ({section.body.length}/5000)
                        </span>
                        <textarea
                          rows={4}
                          maxLength={5000}
                          value={section.body}
                          onChange={(e) => updateSection(idx, 'body', e.target.value)}
                          lang={activeLang}
                          dir={inputDir}
                          className="w-full px-3 py-2 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none resize-y"
                        />
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="block space-y-1" htmlFor="product-scientific-note">
              <span className="text-xs font-semibold text-[#1D1D1D]">
                Scientific evidence &amp; safety note ({currentT.scientificNote.length}/1000)
              </span>
              <textarea
                id="product-scientific-note"
                rows={3}
                maxLength={1000}
                value={currentT.scientificNote}
                onChange={(e) => updateField('scientificNote', e.target.value)}
                lang={activeLang}
                dir={inputDir}
                className="w-full px-3 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none resize-y"
              />
              <span className="block text-[11px] text-[#525252] leading-relaxed">
                Shown in the highlighted evidence/safety box. Note safety cautions and what is
                established science versus traditional use. Do not add treatment claims, guaranteed
                outcomes, or invented citations.
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E5E5E0]">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 bg-[#FCBD00] text-[#1D1D1D] text-xs font-bold hover:bg-[#E5AC00] disabled:opacity-60"
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? isPublished
                    ? 'Save published changes'
                    : 'Save draft changes'
                  : isPublished
                    ? 'Publish bee product'
                    : 'Save as draft'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              className="px-4 py-2.5 border border-[#E5E5E0] bg-white text-xs font-semibold text-[#525252] hover:text-[#1D1D1D] disabled:opacity-60"
            >
              {editingId ? 'Cancel edit' : 'Clear form'}
            </button>
            <span className="text-[11px] text-[#525252] leading-relaxed">
              Drafts are stored privately and never exposed on public pages. Publish only after
              reviewing all three languages.
            </span>
          </div>

          {previewOpen && (
            <section
              aria-label="Draft product preview"
              className="border border-[#1D1D1D] bg-white p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E5E0] pb-3">
                <div>
                  <h4 className="text-sm font-bold text-[#1D1D1D]">Client-side draft preview</h4>
                  <p className="text-[11px] text-[#525252] mt-0.5">
                    Rendered from the unsaved form values. Drafts cannot be viewed publicly; this
                    preview is private to the admin dashboard.
                  </p>
                </div>
                <div role="tablist" aria-label="Preview language" className="flex gap-1.5">
                  {LOCALES.map((locale) => (
                    <button
                      key={locale}
                      type="button"
                      role="tab"
                      aria-selected={previewLocale === locale}
                      onClick={() => setPreviewLocale(locale)}
                      className={`px-2.5 py-1 text-[11px] font-bold border ${
                        previewLocale === locale
                          ? 'bg-[#FCBD00] text-[#1D1D1D] border-[#1D1D1D]'
                          : 'bg-white text-[#525252] border-[#E5E5E0]'
                      }`}
                    >
                      {LOCALE_LABELS[locale]}
                    </button>
                  ))}
                </div>
              </div>

              <article
                lang={previewLocale}
                dir={previewDir}
                className="grid md:grid-cols-12 gap-5 items-start"
              >
                <div className="md:col-span-5">
                  <EditorialImage
                    src={previewCover || undefined}
                    alt={previewName}
                    aspectClass="aspect-[4/3]"
                    className="border border-[#E5E5E0]"
                  />
                </div>
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <h5 className="text-xl font-bold text-[#1D1D1D] font-editorial">
                      {previewName}
                    </h5>
                    {previewSubtitle && (
                      <p className="text-sm text-[#525252] whitespace-pre-line mt-1">
                        {previewSubtitle}
                      </p>
                    )}
                  </div>
                  {previewSummary && (
                    <p className="text-sm text-[#1D1D1D] leading-[1.8] whitespace-pre-line">
                      {previewSummary}
                    </p>
                  )}
                  {previewSections.length > 0 && (
                    <div className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
                      {previewSections.map((section, idx) => (
                        <div key={idx} className="py-3 space-y-1.5">
                          {section.heading && (
                            <h6 className="text-sm font-bold text-[#1D1D1D]">
                              {section.heading}
                            </h6>
                          )}
                          {section.body && (
                            <p className="text-[13px] text-[#525252] leading-[1.8] whitespace-pre-line">
                              {section.body}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {previewNote && (
                    <div
                      className={`border p-3.5 text-xs text-[#1D1D1D] leading-relaxed whitespace-pre-line ${
                        slug.trim().toLowerCase() === 'bee-venom'
                          ? 'bg-[#FFF8E1] border-[#1D1D1D]'
                          : 'bg-[#FAF9F6] border-[#E5E5E0]'
                      }`}
                    >
                      {previewNote}
                    </div>
                  )}
                </div>
              </article>
            </section>
          )}
        </form>

        {/* Firestore Products List + Built-in Reference Products (second on mobile) */}
        <div className="order-2 lg:order-1 lg:col-span-5 space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#1D1D1D]">
                Firestore Bee Products ({products.length})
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
              <p role="status" className="text-sm text-[#525252]">
                Loading bee products...
              </p>
            ) : products.length === 0 ? (
              <div className="border border-dashed border-[#D4D4CE] bg-[#FAF9F6] p-5 text-xs text-[#525252] space-y-2 leading-relaxed">
                <p className="font-bold text-[#1D1D1D]">No Firestore bee products yet.</p>
                <p>
                  Public pages are safely displaying the built-in TANEEN content for the five
                  reference products. Create a new entry or customize a built-in product below to
                  store an editable Firestore copy.
                </p>
              </div>
            ) : (
              <div className="border border-[#E5E5E0] divide-y divide-[#E5E5E0] bg-white max-h-[560px] overflow-y-auto">
                {products.map((product) => {
                  const label = productLabel(product);
                  return (
                    <div
                      key={product.id}
                      className={`p-3.5 flex items-start justify-between gap-2 ${
                        editingId === product.id ? 'bg-[#FAF9F6]' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => startEdit(product)}
                        className="text-start flex-1 min-w-0"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#1D1D1D] truncate">
                            {label}
                          </span>
                          <span
                            className={`shrink-0 px-1.5 py-0.5 text-[10px] font-bold uppercase border ${
                              product.isPublished
                                ? 'bg-green-50 text-green-800 border-green-300'
                                : 'bg-amber-50 text-amber-800 border-amber-300'
                            }`}
                          >
                            {product.isPublished ? 'Published' : 'Draft'}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#525252] mt-1 break-all">
                          /{product.slug || product.id} · order{' '}
                          {Number.isFinite(product.order) ? product.order : '—'} · updated{' '}
                          {formatTimestamp(product.updatedAt)}
                        </div>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleTogglePublished(product)}
                          disabled={
                            togglingId === product.id ||
                            deletingId === product.id ||
                            saving
                          }
                          className="px-2 py-1 text-[11px] font-bold border border-[#E5E5E0] bg-white text-[#1D1D1D] hover:border-[#1D1D1D] disabled:opacity-60"
                        >
                          {togglingId === product.id
                            ? '...'
                            : product.isPublished
                              ? 'Unpublish'
                              : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(product)}
                          disabled={
                            deletingId === product.id ||
                            togglingId === product.id ||
                            saving
                          }
                          aria-label={`Delete bee product ${label}`}
                          className="p-1.5 text-[#525252] hover:text-red-700 disabled:opacity-60"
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

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#1D1D1D]">
              Built-in reference products ({BEE_PRODUCTS_DATA.length})
            </h3>
            <p className="text-[11px] text-[#525252] leading-relaxed">
              Public pages keep using these built-in TANEEN entries until a published Firestore
              entry overrides the same slug. Use “Customize” to open a copy seeded with the
              existing Arabic, Kurdish, and English text as a draft.
            </p>
            <div className="border border-[#E5E5E0] divide-y divide-[#E5E5E0] bg-white">
              {BEE_PRODUCTS_DATA.map((entry, idx) => {
                const override = products.find(
                  (product) => product.slug === entry.slug || product.id === entry.slug
                );
                const statusLabel = override
                  ? override.isPublished
                    ? 'Firestore override · Published'
                    : 'Firestore override · Draft'
                  : 'Static only';
                return (
                  <div
                    key={entry.slug}
                    className="p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1D1D1D] truncate">
                        {entry.name.en}
                      </div>
                      <div className="text-[11px] text-[#525252] break-all">
                        /{entry.slug} · {statusLabel}
                      </div>
                    </div>
                    {override ? (
                      <button
                        type="button"
                        onClick={() => startEdit(override)}
                        className="px-2.5 py-1 text-[11px] font-bold border border-[#1D1D1D] bg-white text-[#1D1D1D] hover:bg-[#F3F2ED] shrink-0"
                      >
                        Edit
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startFromStatic(entry, idx)}
                        disabled={saving || loading}
                        className="px-2.5 py-1 text-[11px] font-bold bg-[#1D1D1D] text-white hover:bg-[#333333] disabled:opacity-50 shrink-0"
                      >
                        Customize
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {missingStaticEntries.length === 0 && (
              <p className="text-[11px] text-[#525252]">
                All built-in reference slugs have a Firestore entry.
              </p>
            )}
          </div>
        </div>
      </div>

      <MediaAssetPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          setCoverImage(asset.url);
          setPickerOpen(false);
        }}
        title="Select Product Cover Image"
      />
    </div>
  );
}
