import { useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import { useRouter } from '../contexts/LocaleContext';
import { UI_DICT } from '../i18n/translations';
import type { Locale, PageRoute } from '../types';
import { TaneenLogo } from './TaneenLogo';

const LOCALE_LABELS: { code: Locale; short: string; full: string }[] = [
  { code: 'ar', short: 'ع', full: 'العربية' },
  { code: 'ku', short: 'ک', full: 'کوردی' },
  { code: 'en', short: 'EN', full: 'English' },
];

export function Header() {
  const { locale, dir, route, navigate, switchLocale, buildHref } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_DICT[locale];

  const navItems: { route: PageRoute; path: string; label: string }[] = [
    { route: 'home', path: '', label: t.nav.home },
    { route: 'bee-world', path: 'bee-world', label: t.nav.beeWorld },
    { route: 'bee-products', path: 'bee-products', label: t.nav.beeProducts },
    { route: 'iraqi-honey', path: 'iraqi-honey', label: t.nav.iraqiHoney },
    { route: 'pollination', path: 'pollination', label: t.nav.pollination },
    { route: 'knowledge', path: 'knowledge', label: t.nav.knowledge },
    { route: 'library', path: 'library', label: t.nav.library },
    { route: 'about', path: 'about', label: t.nav.about },
    { route: 'contact', path: 'contact', label: t.nav.contact },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b-2 border-[#1D1D1D]">
        <div className="max-w-[1380px] mx-auto px-3.5 sm:px-6 lg:px-8 h-15 sm:h-18 flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Zone */}
          <a
            href={buildHref('')}
            onClick={(e) => handleLinkClick(e, '')}
            className="whitespace-nowrap shrink-0"
            aria-label="منصة طنين – صوت العسل العراقي"
          >
            <TaneenLogo size="sm" />
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden xl:flex items-center gap-5 text-[13px] font-semibold text-[#1D1D1D]/75"
          >
            {navItems.map((item) => {
              const isActive = route === item.route;
              return (
                <a
                  key={item.route}
                  href={buildHref(item.path)}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  className={`whitespace-nowrap shrink-0 py-1.5 border-b-[3px] transition-colors ${
                    isActive
                      ? 'text-[#1D1D1D] border-[#FCBD00] font-bold'
                      : 'border-transparent hover:text-[#1D1D1D] hover:border-[#1D1D1D]/25'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Language Switcher & Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              className="flex items-center border-2 border-[#1D1D1D] rounded-full bg-white p-0.5"
              role="group"
              aria-label={t.common.languageLabel}
            >
              {LOCALE_LABELS.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => switchLocale(loc.code)}
                  className={`px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-bold rounded-full transition-colors whitespace-nowrap shrink-0 ${
                    locale === loc.code
                      ? 'bg-[#FCBD00] text-[#1D1D1D]'
                      : 'text-[#1D1D1D]/70 hover:text-[#1D1D1D]'
                  }`}
                  aria-pressed={locale === loc.code}
                  title={loc.full}
                >
                  {loc.code.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="xl:hidden p-1.5 sm:p-2 border-2 border-[#1D1D1D] rounded-xl text-[#1D1D1D] hover:bg-[#FCBD00] transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center"
              aria-label={t.nav.menu}
              aria-expanded={mobileOpen}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Slide-In Drawer respecting RTL/LTR */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-[#1D1D1D]/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className={`absolute top-0 bottom-0 w-[300px] max-w-[85vw] bg-white border-[#E5E5E0] flex flex-col ${
              dir === 'rtl' ? 'right-0 border-l' : 'left-0 border-r'
            }`}
          >
            <div className="h-16 px-5 border-b border-[#E5E5E0] flex items-center justify-between">
              <TaneenLogo />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 text-[#1D1D1D] hover:bg-[#FAF9F6] min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label={t.nav.close}
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-4 px-5 flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive = route === item.route;
                return (
                  <a
                    key={item.route}
                    href={buildHref(item.path)}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className={`py-3 px-3 text-base border-b border-[#F2F2EE] flex items-center justify-between transition-colors ${
                      isActive
                        ? 'text-[#1D1D1D] font-bold bg-[#FFF8E1]'
                        : 'text-[#525252] hover:text-[#1D1D1D] hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="w-2 h-2 bg-[#FCBD00]" aria-hidden="true" />}
                  </a>
                );
              })}
              <a
                href={buildHref('articles')}
                onClick={(e) => handleLinkClick(e, 'articles')}
                className={`py-3 px-3 text-base border-b border-[#F2F2EE] ${
                  route === 'articles' ? 'text-[#1D1D1D] font-bold bg-[#FFF8E1]' : 'text-[#525252]'
                }`}
              >
                {t.nav.articles}
              </a>
            </nav>

            <div className="p-5 border-t border-[#E5E5E0] bg-[#FAF9F6]">
              <div className="flex items-center gap-2 text-xs text-[#525252] mb-2">
                <Globe size={14} />
                <span>{t.common.languageLabel}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {LOCALE_LABELS.map((loc) => (
                  <button
                    key={loc.code}
                    type="button"
                    onClick={() => {
                      switchLocale(loc.code);
                      setMobileOpen(false);
                    }}
                    className={`py-2 text-xs font-semibold border transition-colors min-h-[40px] ${
                      locale === loc.code
                        ? 'bg-[#1D1D1D] text-white border-[#1D1D1D]'
                        : 'bg-white text-[#1D1D1D] border-[#E5E5E0]'
                    }`}
                  >
                    {loc.full}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
