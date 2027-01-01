import { useState } from 'react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative w-full ${aspectClass} bg-[#FAF9F6] border border-[#E5E5E0] flex flex-col items-center justify-center p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-60"
        >
          <path
            d="M16 3L27 9.35V22.05L16 28.4L5 22.05V9.35L16 3Z"
            stroke="#1D1D1D"
            strokeWidth="1.5"
          />
          <path
            d="M16 9L21.5 12.2V18.6L16 21.8L10.5 18.6V12.2L16 9Z"
            fill="#FCBD00"
          />
        </svg>
        <span className="text-xs text-[#525252] max-w-[220px] leading-relaxed">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`relative w-full overflow-hidden bg-[#FAF9F6] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
