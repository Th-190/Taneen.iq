import { useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { SeoHead } from '../components/SeoHead';
import { useRouter } from '../contexts/LocaleContext';
import { submitContactMessage } from '../data/firestoreService';
import { UI_DICT } from '../i18n/translations';
import type { CollaborationType } from '../types';

const CONTACT_COOLDOWN_MS = 30_000;
const CONTACT_MIN_FILL_MS = 1_200;
const CONTACT_LAST_SUBMIT_KEY = 'taneen_contact_last_submit';

export function ContactPage() {
  const { locale } = useRouter();
  const t = UI_DICT[locale];
  const mountedAtRef = useRef<number>(Date.now());

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [collaborationType, setCollaborationType] = useState<CollaborationType>('general');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Silently discard automated bot submissions filling the hidden honeypot field.
    if (honeypot.trim().length > 0) {
      setStatus('success');
      return;
    }

    // Basic client-side timing and cooldown guard against instant/burst spam.
    if (Date.now() - mountedAtRef.current < CONTACT_MIN_FILL_MS) {
      setStatus('error');
      return;
    }
    try {
      const lastSubmit = Number(window.localStorage.getItem(CONTACT_LAST_SUBMIT_KEY) || '0');
      if (lastSubmit > 0 && Date.now() - lastSubmit < CONTACT_COOLDOWN_MS) {
        setStatus('error');
        return;
      }
    } catch {
      // Ignore storage access errors in private browsing.
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (
      cleanName.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      cleanSubject.length < 2 ||
      cleanMessage.length < 10
    ) {
      setStatus('error');
      return;
    }
    setSubmitting(true);
    setStatus('idle');
    try {
      await submitContactMessage({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        collaborationType,
        locale,
      });
      try {
        window.localStorage.setItem(CONTACT_LAST_SUBMIT_KEY, String(Date.now()));
      } catch {
        // Ignore storage quota or private browsing errors.
      }
      setStatus('success');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead
        title={`${t.contact.title} – TANEEN`}
        description={t.contact.subtitle}
      />

      <div className="max-w-[1180px] mx-auto px-6 lg:px-8 space-y-12">
        <div>
          <Breadcrumb items={[{ label: t.nav.contact }]} />
          <div className="border-b border-[#E5E5E0] pb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-3">
              {t.contact.title}
            </h1>
            <p className="text-base text-[#525252] max-w-2xl leading-relaxed">
              {t.contact.subtitle}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Contact Form backed by Firestore */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 border border-[#E5E5E0] p-6 md:p-8 space-y-5 bg-[#FAF9F6]"
          >
            {status === 'success' && (
              <div className="bg-white border border-[#1D1D1D] p-4 text-sm text-[#1D1D1D] flex items-start gap-2.5">
                <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-[#1D1D1D]" />
                <span>{t.contact.success}</span>
              </div>
            )}
            {status === 'error' && (
              <div className="bg-[#FFF8E1] border border-[#1D1D1D] p-4 text-sm text-[#1D1D1D]">
                {t.contact.error}
              </div>
            )}

            {/* Invisible honeypot field for basic automated bot filtering */}
            <div className="sr-only" aria-hidden="true">
              <label>
                Website
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#1D1D1D]">{t.contact.nameLabel}</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#1D1D1D]">{t.contact.emailLabel}</span>
                <input
                  type="email"
                  required
                  maxLength={200}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#1D1D1D]">
                  {t.contact.subjectLabel}
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={200}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#1D1D1D]">{t.contact.typeLabel}</span>
                <select
                  value={collaborationType}
                  onChange={(e) => setCollaborationType(e.target.value as CollaborationType)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none"
                >
                  {(Object.keys(t.contact.types) as CollaborationType[]).map((key) => (
                    <option key={key} value={key}>
                      {t.contact.types[key]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#1D1D1D]">
                {t.contact.messageLabel}
              </span>
              <textarea
                required
                minLength={10}
                maxLength={3000}
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E5E0] focus:border-[#1D1D1D] outline-none resize-y"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold hover:bg-[#E5AC00] disabled:opacity-60 transition-colors"
            >
              {submitting ? t.contact.submitting : t.contact.submit}
            </button>
          </form>

          {/* Collaboration Categories */}
          <aside className="lg:col-span-5 space-y-6">
            <h2 className="text-xl font-bold text-[#1D1D1D]">{t.contact.collaborationTitle}</h2>
            <ul className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
              {(['beekeeper', 'researcher', 'agriculture', 'education', 'media'] as const).map(
                (type, idx) => (
                  <li key={type} className="py-3.5 flex items-center gap-3 text-sm text-[#1D1D1D]">
                    <span className="text-xs text-[#525252] tabular-nums">0{idx + 1}</span>
                    <span>{t.contact.types[type]}</span>
                  </li>
                )
              )}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}
