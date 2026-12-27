import { useEffect, useState } from 'react';
import { Play, X } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { EditorialImage } from '../components/EditorialImage';
import { SeoHead } from '../components/SeoHead';
import { useRouter } from '../contexts/LocaleContext';
import { TANEEN_IMAGES } from '../data/assets';
import { extractYouTubeEmbedUrl, fetchPublishedMedia } from '../data/firestoreService';
import { UI_DICT } from '../i18n/translations';
import type { MediaItemRecord, MediaType } from '../types';

export function LibraryPage() {
  const { locale } = useRouter();
  const t = UI_DICT[locale];
  const [items, setItems] = useState<MediaItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<MediaType | 'all'>('all');
  const [activeVideo, setActiveVideo] = useState<MediaItemRecord | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchPublishedMedia(40)
      .then((res) => {
        if (!mounted) return;
        setItems(res);
      })
      .catch(() => {
        if (mounted) setItems([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = items.filter((item) => {
    const langMatch = item.language === 'all' || item.language === locale;
    const typeMatch = typeFilter === 'all' || item.mediaType === typeFilter;
    return langMatch && typeMatch;
  });

  const embedUrl = activeVideo ? extractYouTubeEmbedUrl(activeVideo.youtubeUrl) : null;

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead
        title={`${t.nav.library} – TANEEN`}
        description={t.home.mediaSubtitle}
      />

      <div className="max-w-[1380px] mx-auto px-6 lg:px-8 space-y-10">
        <div>
          <Breadcrumb items={[{ label: t.nav.library }]} />
          <div className="border-b border-[#E5E5E0] pb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-3">
              {t.nav.library}
            </h1>
            <p className="text-base text-[#525252] max-w-2xl leading-relaxed">
              {t.home.mediaSubtitle}
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'video', 'reel', 'interview', 'infographic'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`px-4 py-2 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                typeFilter === type
                  ? 'bg-[#1D1D1D] text-white border-[#1D1D1D]'
                  : 'bg-white text-[#525252] border-[#E5E5E0] hover:text-[#1D1D1D]'
              }`}
            >
              {type === 'all' ? t.common.allCategories : type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-12 text-sm text-[#525252]">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-[#FAF9F6] border border-[#E5E5E0] p-10 text-sm text-[#525252] leading-relaxed">
            {t.home.mediaEmpty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="border border-[#E5E5E0] bg-white flex flex-col justify-between"
              >
                <div>
                  <div className="relative">
                    <EditorialImage
                      src={item.thumbnailUrl || TANEEN_IMAGES.zagrosApiary}
                      alt={item.title}
                      aspectClass="aspect-[16/9]"
                    />
                    <button
                      type="button"
                      onClick={() => setActiveVideo(item)}
                      className="absolute inset-0 bg-[#1D1D1D]/25 hover:bg-[#1D1D1D]/45 transition-colors flex items-center justify-center"
                      aria-label={item.title}
                    >
                      <span className="w-12 h-12 bg-[#FCBD00] text-[#1D1D1D] flex items-center justify-center">
                        <Play size={20} fill="currentColor" />
                      </span>
                    </button>
                  </div>
                  <div className="p-6 space-y-2">
                    <div className="text-xs text-[#525252]">
                      {item.mediaType} · {item.language.toUpperCase()}
                    </div>
                    <h2 className="text-lg font-bold text-[#1D1D1D]">{item.title}</h2>
                    <p className="text-sm text-[#525252] leading-relaxed">{item.description}</p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => setActiveVideo(item)}
                    className="w-full py-2.5 border border-[#1D1D1D] text-xs font-bold text-[#1D1D1D] hover:bg-[#1D1D1D] hover:text-white transition-colors"
                  >
                    Watch Video
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Embedded YouTube Modal Player */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-[#1D1D1D]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-4xl border border-[#E5E5E0] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5E5E0] flex items-center justify-between gap-4">
              <h3 className="text-base font-bold text-[#1D1D1D] truncate">
                {activeVideo.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="p-1.5 text-[#1D1D1D] hover:bg-[#FAF9F6]"
                aria-label={t.nav.close}
              >
                <X size={20} />
              </button>
            </div>
            <div className="aspect-video bg-black">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={activeVideo.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-sm p-6 text-center">
                  Invalid YouTube URL. Please verify the link in the Admin Dashboard.
                </div>
              )}
            </div>
            <div className="p-6 text-sm text-[#525252] leading-relaxed">
              {activeVideo.description}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
