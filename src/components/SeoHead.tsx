import { useEffect } from 'react';
import { useRouter } from '../contexts/LocaleContext';
import type { Locale } from '../types';

interface SeoHeadProps {
  title: string;
  description: string;
  type?: 'website' | 'article';
  publishedDate?: string;
  image?: string;
}

const LOCALES: Locale[] = ['ar', 'ku', 'en'];

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLinkTag(rel: string, href: string, hreflang?: string) {
  const selector = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    if (hreflang) el.setAttribute('hreflang', hreflang);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function SeoHead({
  title,
  description,
  type = 'website',
  publishedDate,
  image,
}: SeoHeadProps) {
  const { locale, subpath } = useRouter();

  useEffect(() => {
    const origin = window.location.origin;
    const sub = subpath ? `/${subpath}` : '';
    const canonical = `${origin}/${locale}${sub}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonical);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);

    if (image) {
      const fullImg = image.startsWith('http') ? image : `${origin}${image}`;
      setMetaTag('property', 'og:image', fullImg);
      setMetaTag('name', 'twitter:image', fullImg);
    }

    setLinkTag('canonical', canonical);
    LOCALES.forEach((loc) => {
      setLinkTag('alternate', `${origin}/${loc}${sub}`, loc);
    });
    setLinkTag('alternate', `${origin}/ar${sub}`, 'x-default');

    // Structured Data (JSON-LD)
    const scriptId = 'taneen-dynamic-schema';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const schema =
      type === 'article'
        ? {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: title,
            description,
            inLanguage: locale,
            mainEntityOfPage: canonical,
            ...(publishedDate ? { datePublished: publishedDate } : {}),
            publisher: {
              '@type': 'Organization',
              name: 'TANEEN – Voice of Iraqi Honey',
              url: origin,
            },
          }
        : {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'TANEEN – Voice of Iraqi Honey',
            alternateName: ['طنين', 'تەنین'],
            url: origin,
            description,
            inLanguage: ['ar', 'ku', 'en'],
          };

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }, [locale, subpath, title, description, type, publishedDate, image]);

  return null;
}
