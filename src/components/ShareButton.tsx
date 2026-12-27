import { useState } from 'react';
import { Check, Share2 } from 'lucide-react';
import { useRouter } from '../contexts/LocaleContext';
import { UI_DICT } from '../i18n/translations';

interface ShareButtonProps {
  title: string;
  url?: string;
}

export function ShareButton({ title, url }: ShareButtonProps) {
  const { locale } = useRouter();
  const t = UI_DICT[locale];
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareUrl = url || window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-2 px-4 py-2 border border-[#E5E5E0] text-xs font-semibold text-[#1D1D1D] hover:bg-[#FAF9F6] transition-colors whitespace-nowrap shrink-0"
    >
      {copied ? <Check size={14} /> : <Share2 size={14} />}
      <span>{copied ? t.common.copied : t.common.share}</span>
    </button>
  );
}
