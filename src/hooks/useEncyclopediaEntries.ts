import { useEffect, useState } from 'react';
import {
  fetchPublishedEncyclopedia,
  readCachedEncyclopediaEntries,
} from '../data/encyclopediaService';
import type { EncyclopediaDomain, EncyclopediaEntryRecord, Locale } from '../types';

export function useEncyclopediaEntries(domain: EncyclopediaDomain, locale: Locale) {
  const [entries, setEntries] = useState<EncyclopediaEntryRecord[]>(
    () => readCachedEncyclopediaEntries(domain, locale) || []
  );

  useEffect(() => {
    let active = true;
    const cached = readCachedEncyclopediaEntries(domain, locale);
    if (cached && cached.length > 0) {
      setEntries(cached);
    } else {
      setEntries([]);
    }

    fetchPublishedEncyclopedia(domain, locale)
      .then((list) => {
        if (!active) return;
        if (list.length > 0) {
          setEntries(list);
        }
      })
      .catch(() => {
        // Offline or permission fallback already handled inside service.
      });

    return () => {
      active = false;
    };
  }, [domain, locale]);

  return entries;
}
