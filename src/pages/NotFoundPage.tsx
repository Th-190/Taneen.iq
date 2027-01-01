import { SeoHead } from '../components/SeoHead';
import { useRouter } from '../contexts/LocaleContext';
import { UI_DICT } from '../i18n/translations';

export function NotFoundPage() {
  const { locale, navigate } = useRouter();
  const t = UI_DICT[locale];

  return (
    <div className="min-h-[60vh] bg-white flex items-center justify-center px-6 py-20">
      <SeoHead title={`404 – ${t.common.notFoundTitle} | TANEEN`} description={t.common.notFoundBody} />
      <div className="max-w-lg w-full border border-[#E5E5E0] p-10 text-center space-y-5 bg-[#FAF9F6]">
        <div className="text-5xl font-bold text-[#1D1D1D] tabular-nums">404</div>
        <h1 className="text-2xl font-bold text-[#1D1D1D] font-editorial">
          {t.common.notFoundTitle}
        </h1>
        <p className="text-sm text-[#525252] leading-relaxed">{t.common.notFoundBody}</p>
        <button
          type="button"
          onClick={() => navigate('')}
          className="px-6 py-3 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold hover:bg-[#E5AC00] transition-colors"
        >
          {t.common.backToHome}
        </button>
      </div>
    </div>
  );
}
