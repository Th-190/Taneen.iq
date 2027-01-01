import { Breadcrumb } from '../components/Breadcrumb';
import { SeoHead } from '../components/SeoHead';
import { useRouter } from '../contexts/LocaleContext';
import { UI_DICT } from '../i18n/translations';
import type { Locale } from '../types';

const PRIVACY_TEXT: Record<Locale, string[]> = {
  ar: [
    'تحترم منصة طنين خصوصية زوارها. لا نجمع أي بيانات شخصية دون إدخالها الطوعي عبر نموذج تواصل معنا.',
    'الرسائل المرسلة عبر نموذج التواصل تُحفظ بأمان داخل قاعدة بيانات محمية ولا يمكن قراءتها إلا من قبل مدير المنصة المخوّل.',
    'يُخزّن تفضيل اللغة محلياً في متصفحك فقط (localStorage) لضمان ثبات اللغة المختارة أثناء التنقل.',
    'لم يتم تفعيل الاشتراك بالنشرة البريدية بعد لحين ربط خدمة بريدية رسمية وآمنة.',
  ],
  ku: [
    'تەنین ڕێز لە تایبەتمەندی سەردانکەرانی دەگرێت و هیچ زانیارییەکی کەسی کۆناکاتەوە جگە لە فۆڕمی پەیوەندی.',
    'پەیامەکان لە بنکەدراوەیەکی پارێزراو هەڵدەگیرێن و تەنیا بەڕێوەبەر دەتوانێت بیانخوێنێتەوە.',
    'زمانی هەڵبژێردراو تەنیا لەناو وێبگەڕەکەتدا هەڵدەگیرێت.',
  ],
  en: [
    'TANEEN respects visitor privacy and does not collect personal information except what you voluntarily submit via the Contact Us form.',
    'Contact inquiries are stored securely in a restricted database accessible strictly to verified platform administrators.',
    'Your selected language preference is stored locally in your browser (localStorage) solely to preserve your reading experience.',
    'Newsletter email collection remains disabled until an approved, secure mailing service is connected.',
  ],
};

export function PrivacyPage() {
  const { locale } = useRouter();
  const t = UI_DICT[locale];

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead title={`${t.nav.privacy} – TANEEN`} description={t.nav.privacy} />
      <div className="max-w-[820px] mx-auto px-6 space-y-8">
        <Breadcrumb items={[{ label: t.nav.privacy }]} />
        <h1 className="text-3xl font-bold text-[#1D1D1D] font-editorial border-b border-[#E5E5E0] pb-6">
          {t.nav.privacy}
        </h1>
        <div className="space-y-5 text-[15px] text-[#525252] leading-[1.85]">
          {PRIVACY_TEXT[locale].map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
