import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import type { Locale, PageRoute, TextDirection } from '../types';

const LOCALES: Locale[] = ['ar', 'ku', 'en'];
const STORAGE_KEY = 'taneen_locale';

interface ParsedLocation {
  locale: Locale;
  route: PageRoute;
  slug: string;
  subpath: string;
}

function parsePathname(pathname: string): ParsedLocation {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  const parts = cleaned.split('/').filter(Boolean);

  let locale: Locale = 'ar';
  let rest = parts;

  if (parts.length > 0 && LOCALES.includes(parts[0] as Locale)) {
    locale = parts[0] as Locale;
    rest = parts.slice(1);
  } else if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
    if (saved && LOCALES.includes(saved)) {
      locale = saved;
    }
  }

  const head = rest[0] || '';
  const tail = rest[1] || '';
  const subpath = rest.join('/');

  switch (head) {
    case '':
      return { locale, route: 'home', slug: '', subpath: '' };
    case 'bee-world':
      return { locale, route: 'bee-world', slug: tail, subpath };
    case 'bee-products':
      return { locale, route: 'bee-products', slug: tail, subpath };
    case 'iraqi-honey':
      return { locale, route: 'iraqi-honey', slug: '', subpath };
    case 'pollination':
      return { locale, route: 'pollination', slug: '', subpath };
    case 'knowledge':
      return { locale, route: 'knowledge', slug: '', subpath };
    case 'library':
      return { locale, route: 'library', slug: '', subpath };
    case 'articles':
      if (tail) {
        return { locale, route: 'article-detail', slug: tail, subpath };
      }
      return { locale, route: 'articles', slug: '', subpath };
    case 'about':
      return { locale, route: 'about', slug: '', subpath };
    case 'contact':
      return { locale, route: 'contact', slug: '', subpath };
    case 'privacy':
      return { locale, route: 'privacy', slug: '', subpath };
    case 'admin':
      return { locale, route: 'admin', slug: tail, subpath };
    default:
      return { locale, route: 'not-found', slug: '', subpath };
  }
}

interface RouterContextValue {
  locale: Locale;
  dir: TextDirection;
  route: PageRoute;
  slug: string;
  subpath: string;
  navigate: (subpath: string, targetLocale?: Locale) => void;
  switchLocale: (nextLocale: Locale) => void;
  buildHref: (subpath: string, targetLocale?: Locale) => string;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function LocaleRouterProvider({ children }: { children: React.ReactNode }) {
  const [locationState, setLocationState] = useState<ParsedLocation>(() => {
    if (typeof window === 'undefined') {
      return { locale: 'ar', route: 'home', slug: '', subpath: '' };
    }
    return parsePathname(window.location.pathname);
  });

  // Ensure initial URL has explicit locale prefix (/ar/, /ku/, /en/)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const parts = window.location.pathname.split('/').filter(Boolean);
    if (parts.length === 0 || !LOCALES.includes(parts[0] as Locale)) {
      const target = `/${locationState.locale}${parts.length > 0 ? '/' + parts.join('/') : '/'}`;
      window.history.replaceState({}, '', target);
    }
  }, [locationState.locale]);

  useEffect(() => {
    const handlePop = () => {
      setLocationState(parsePathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const dir: TextDirection = locationState.locale === 'en' ? 'ltr' : 'rtl';

  // Sync <html lang="" dir=""> and persist language choice
  useEffect(() => {
    document.documentElement.lang = locationState.locale;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(STORAGE_KEY, locationState.locale);
    } catch {
      // ignore storage errors
    }
  }, [locationState.locale, dir]);

  const buildHref = useCallback(
    (subpath: string, targetLocale?: Locale) => {
      const loc = targetLocale || locationState.locale;
      const clean = subpath.replace(/^\/+|\/+$/g, '');
      return clean ? `/${loc}/${clean}` : `/${loc}/`;
    },
    [locationState.locale]
  );

  const navigate = useCallback(
    (subpath: string, targetLocale?: Locale) => {
      const loc = targetLocale || locationState.locale;
      const clean = subpath.replace(/^\/+|\/+$/g, '');
      const nextUrl = clean ? `/${loc}/${clean}` : `/${loc}/`;
      if (window.location.pathname !== nextUrl) {
        window.history.pushState({}, '', nextUrl);
      }
      setLocationState(parsePathname(nextUrl));
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [locationState.locale]
  );

  const switchLocale = useCallback(
    (nextLocale: Locale) => {
      if (nextLocale === locationState.locale) return;
      navigate(locationState.subpath, nextLocale);
    },
    [locationState.locale, locationState.subpath, navigate]
  );

  const value = useMemo(
    () => ({
      locale: locationState.locale,
      dir,
      route: locationState.route,
      slug: locationState.slug,
      subpath: locationState.subpath,
      navigate,
      switchLocale,
      buildHref,
    }),
    [locationState, dir, navigate, switchLocale, buildHref]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside LocaleRouterProvider');
  return ctx;
}
