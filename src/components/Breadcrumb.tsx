import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from '../contexts/LocaleContext';
import { UI_DICT } from '../i18n/translations';

interface CrumbItem {
  label: string;
  path?: string;
}

export function Breadcrumb({ items }: { items: CrumbItem[] }) {
  const { locale, dir, navigate, buildHref } = useRouter();
  const t = UI_DICT[locale];
  const Sep = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <nav aria-label="Breadcrumb" className="text-xs text-[#525252] mb-6">
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <a
            href={buildHref('')}
            onClick={(e) => {
              e.preventDefault();
              navigate('');
            }}
            className="hover:text-[#1D1D1D] underline-offset-4 hover:underline"
          >
            {t.common.breadcrumbHome}
          </a>
        </li>
        {items.map((item, idx) => (
          <li key={idx} className="flex items-center gap-2">
            <Sep size={13} className="opacity-50" aria-hidden="true" />
            {item.path ? (
              <a
                href={buildHref(item.path)}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path!);
                }}
                className="hover:text-[#1D1D1D] underline-offset-4 hover:underline"
              >
                {item.label}
              </a>
            ) : (
              <span className="text-[#1D1D1D] font-medium">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
