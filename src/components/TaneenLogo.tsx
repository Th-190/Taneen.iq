import { TANEEN_BRAND } from '../data/assets';
import { useRouter } from '../contexts/LocaleContext';

interface TaneenLogoProps {
  inverted?: boolean;
  showSubtext?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function TaneenLogo({
  inverted = false,
  showSubtext = false,
  size = 'md',
}: TaneenLogoProps) {
  const { locale } = useRouter();
  const isArabic = locale === 'ar';
  const isKurdish = locale === 'ku';

  const brandTitle = isArabic ? 'منصة طنين' : isKurdish ? 'پلاتفۆرمی تەنین' : 'TANEEN';
  const brandSub = isArabic
    ? 'صوت العسل العراقي'
    : isKurdish
    ? 'دەنگی هەنگوینی عێراق'
    : 'Voice of Iraqi Honey';

  const iconSize = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-14' : 'h-10';
  const textColor = inverted ? 'text-white' : 'text-[#1D1D1D]';
  const subColor = inverted ? 'text-[#FCBD00]' : 'text-[#1D1D1D]/80';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <img
        src={TANEEN_BRAND.beeIcon}
        alt={brandTitle}
        className={`${iconSize} w-auto object-contain shrink-0`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight font-editorial ${
            size === 'lg' ? 'text-2xl' : 'text-lg'
          } ${textColor}`}
        >
          {brandTitle}
        </span>
        {showSubtext && (
          <span className={`text-[11px] font-semibold mt-1 ${subColor}`}>
            {brandSub}
          </span>
        )}
      </span>
    </span>
  );
}
