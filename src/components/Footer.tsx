import { useRouter } from '../contexts/LocaleContext';
import { UI_DICT } from '../i18n/translations';
import type { Locale } from '../types';
import { TANEEN_BRAND } from '../data/assets';

const LANGUAGES: { code: Locale; label: string }[] = [
  { code: 'ar', label: 'العربية' },
  { code: 'ku', label: 'کوردی' },
  { code: 'en', label: 'English' },
];

export function Footer() {
  const { locale, navigate, switchLocale, buildHref } = useRouter();
  const t = UI_DICT[locale];

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <footer className="bg-[#1D1D1D] text-white border-t-2 border-[#1D1D1D]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-4 space-y-4">
            <img
              src={TANEEN_BRAND.lockupDark}
              alt="منصة طنين – صوت العسل العراقي"
              className="h-24 sm:h-32 w-auto object-contain"
            />
            <p className="text-sm text-neutral-300 leading-relaxed max-w-sm">
              {t.common.footerAbout}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-neutral-400">
              <span>{t.common.languageLabel}:</span>
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => switchLocale(lang.code)}
                  className={`underline-offset-4 transition-colors ${
                    locale === lang.code
                      ? 'text-[#FCBD00] font-semibold underline'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Pages */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-white">{t.common.pagesLabel}</h2>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <a href={buildHref('bee-world')} onClick={(e) => handleNav(e, 'bee-world')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.beeWorld}
                </a>
              </li>
              <li>
                <a href={buildHref('bee-products')} onClick={(e) => handleNav(e, 'bee-products')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.beeProducts}
                </a>
              </li>
              <li>
                <a href={buildHref('iraqi-honey')} onClick={(e) => handleNav(e, 'iraqi-honey')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.iraqiHoney}
                </a>
              </li>
              <li>
                <a href={buildHref('pollination')} onClick={(e) => handleNav(e, 'pollination')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.pollination}
                </a>
              </li>
            </ul>
          </div>

          {/* Knowledge & Media */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-white">{t.nav.knowledge}</h2>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <a href={buildHref('knowledge')} onClick={(e) => handleNav(e, 'knowledge')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.knowledge}
                </a>
              </li>
              <li>
                <a href={buildHref('articles')} onClick={(e) => handleNav(e, 'articles')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.articles}
                </a>
              </li>
              <li>
                <a href={buildHref('library')} onClick={(e) => handleNav(e, 'library')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.library}
                </a>
              </li>
              <li>
                <a href={buildHref('about')} onClick={(e) => handleNav(e, 'about')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.about}
                </a>
              </li>
            </ul>
          </div>

          {/* Connect & Legal */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-semibold text-white">{t.common.connectLabel}</h2>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              <li>
                <a href={buildHref('contact')} onClick={(e) => handleNav(e, 'contact')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.contact}
                </a>
              </li>
              <li>
                <a href={buildHref('privacy')} onClick={(e) => handleNav(e, 'privacy')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.privacy}
                </a>
              </li>
              <li>
                <a href={buildHref('admin')} onClick={(e) => handleNav(e, 'admin')} className="hover:text-[#FCBD00] transition-colors">
                  {t.nav.admin}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-400">
          <p>{t.common.copyright}</p>
          <p className="text-neutral-500">
            {t.brandTagline} · Arabic / Kurdish / English
          </p>
        </div>
      </div>
    </footer>
  );
}
