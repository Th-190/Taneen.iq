import { useState } from 'react';
import type { Locale } from '../types';

interface PollinationStep {
  num: string;
  label: Record<Locale, string>;
  detail: Record<Locale, string>;
}

const STEPS: PollinationStep[] = [
  {
    num: '01',
    label: {
      ar: 'الانجذاب إلى الزهرة',
      ku: 'ڕاکێشان بۆ گوڵ',
      en: 'Flower Attraction',
    },
    detail: {
      ar: 'تنجذب نحلة العسل إلى الألوان والروائح الزهرية بحثاً عن الرحيق وحبوب اللقاح كمصدر للطاقة والبروتين.',
      ku: 'هەنگ بۆ دەستخستنی شیلە و گەردە وەک سەرچاوەی وزە و پڕۆتین، بە ڕەنگ و بۆنی گوڵەکان ڕادەکێشرێت.',
      en: 'Honeybees are drawn to floral colors and scent guides while foraging for nectar (carbohydrates) and pollen (protein).',
    },
  },
  {
    num: '02',
    label: {
      ar: 'التصاق حبوب اللقاح',
      ku: 'لکانی گەردەی گوڵ',
      en: 'Pollen Adhesion',
    },
    detail: {
      ar: 'أثناء امتصاص الرحيق، تلتصق حبوب اللقاح من المتك (عضو الذكورة) بالشعيرات الدقيقة على جسم النحلة وأرجلها.',
      ku: 'لە کاتی مژینی شیلەدا، گەردەکانی گوڵ لە نێرینەی گوڵەوە دەلکێن بە مووە وردەکانی سەر لەش و قاچی هەنگەکە.',
      en: 'While reaching for nectar, pollen grains from the flower’s anthers adhere naturally to the branched hairs across the bee’s body.',
    },
  },
  {
    num: '03',
    label: {
      ar: 'الانتقال إلى زهرة أخرى',
      ku: 'گواستنەوە بۆ گوڵێکی تر',
      en: 'Cross-Flower Transfer',
    },
    detail: {
      ar: 'تميل نحل العسل إلى زيارة نفس النوع النباتي في الرحلة الواحدة، ما يزيد من دقة التلقيح الخلطي بين الأزهار.',
      ku: 'هەنگەکان لە یەک گەشتدا زیاتر سەردانی هەمان جۆری ڕووەک دەکەن، ئەمەش کارایی گەردەکردن زیاد دەکات.',
      en: 'Because bees exhibit floral constancy—visiting one plant species per trip—they move compatible pollen efficiently between blooms.',
    },
  },
  {
    num: '04',
    label: {
      ar: 'الإخصاب وإنتاج البذور',
      ku: 'پیتاندن و دروستبوونی تۆو',
      en: 'Fertilization & Fruit Set',
    },
    detail: {
      ar: 'تتساقط حبوب اللقاح على الميسم (عضو التأنيث)، لتبدأ عملية الإخصاب وتكوين الثمار والبذور واستمرار التنوع الحيوي.',
      ku: 'گەردەکان دەکەونە سەر مێینەی گوڵ و پڕۆسەی پیتاندن و دروستبوونی میوە و تۆو دەست پێدەکات.',
      en: 'Pollen grains brush onto the sticky stigma of the next bloom, enabling fertilization, fruit development, and healthy seed production.',
    },
  },
];

export function PollinationDiagram({ locale }: { locale: Locale }) {
  const [active, setActive] = useState(0);
  const current = STEPS[active];

  const titles: Record<Locale, { heading: string; sub: string; flowerA: string; flowerB: string; anther: string; stigma: string }> = {
    ar: {
      heading: 'مخطط توضيحي تفاعلي: كيف تنتقل حبوب اللقاح؟',
      sub: 'اختر كل مرحلة لاستعراض المسار البيولوجي لعملية التلقيح الخلطي.',
      flowerA: 'الزهرة المانحة (أ)',
      flowerB: 'الزهرة المستقبلة (ب)',
      anther: 'المتك',
      stigma: 'الميسم',
    },
    ku: {
      heading: 'هێڵکاری کارلێککەر: گەردەکردن چۆن ڕوودەدات؟',
      sub: 'هەر قۆناغێک هەڵبژێرە بۆ بینینی ڕێڕەوی زیندەیی گواستنەوەی گەردە.',
      flowerA: 'گوڵی بەخشەر (أ)',
      flowerB: 'گوڵی وەرگر (ب)',
      anther: 'نێرینە',
      stigma: 'مێینە',
    },
    en: {
      heading: 'Interactive Diagram: How Pollen Travels',
      sub: 'Select each stage to examine the biological sequence of insect pollination.',
      flowerA: 'Donor Flower (A)',
      flowerB: 'Recipient Flower (B)',
      anther: 'Anther',
      stigma: 'Stigma',
    },
  };

  const t = titles[locale];

  return (
    <div className="border border-[#E5E5E0] bg-[#FAF9F6] p-6 md:p-10">
      <div className="mb-8">
        <h3 className="text-xl md:text-2xl font-bold text-[#1D1D1D] font-editorial mb-2">
          {t.heading}
        </h3>
        <p className="text-sm text-[#525252]">{t.sub}</p>
      </div>

      {/* Stage Selector Controls */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-8">
        {STEPS.map((step, idx) => (
          <button
            key={step.num}
            type="button"
            onClick={() => setActive(idx)}
            className={`text-start p-3 border transition-colors min-h-[48px] ${
              active === idx
                ? 'bg-[#1D1D1D] text-white border-[#1D1D1D]'
                : 'bg-white text-[#1D1D1D] border-[#E5E5E0] hover:border-[#1D1D1D]'
            }`}
          >
            <span
              className={`block text-xs tabular-nums mb-1 ${
                active === idx ? 'text-[#FCBD00]' : 'text-[#525252]'
              }`}
            >
              {step.num}
            </span>
            <span className="text-sm font-semibold block truncate">{step.label[locale]}</span>
          </button>
        ))}
      </div>

      {/* Clean Scientific SVG Stage */}
      <div className="grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 bg-white border border-[#E5E5E0] p-4 md:p-6">
          <svg
            viewBox="0 0 640 240"
            className="w-full h-auto"
            role="img"
            aria-label={t.heading}
          >
            {/* Ground / Stem Baseline */}
            <line x1="20" y1="215" x2="620" y2="215" stroke="#E5E5E0" strokeWidth="1.5" />

            {/* Flower A */}
            <g transform="translate(150, 145)">
              <line x1="0" y1="15" x2="0" y2="70" stroke="#1D1D1D" strokeWidth="2.5" />
              <ellipse cx="-26" cy="-12" rx="22" ry="11" fill="#FAF9F6" stroke="#1D1D1D" strokeWidth="1.5" transform="rotate(-25 -26 -12)" />
              <ellipse cx="26" cy="-12" rx="22" ry="11" fill="#FAF9F6" stroke="#1D1D1D" strokeWidth="1.5" transform="rotate(25 26 -12)" />
              <ellipse cx="0" cy="-26" rx="12" ry="22" fill="#FAF9F6" stroke="#1D1D1D" strokeWidth="1.5" />
              <ellipse cx="0" cy="8" rx="16" ry="10" fill={active === 1 ? '#FCBD00' : '#FFF4C2'} stroke="#1D1D1D" strokeWidth="1.5" />
              {/* Anthers with Pollen dots */}
              <line x1="-10" y1="2" x2="-18" y2="-18" stroke="#1D1D1D" strokeWidth="1.5" />
              <line x1="10" y1="2" x2="18" y2="-18" stroke="#1D1D1D" strokeWidth="1.5" />
              <circle cx="-18" cy="-18" r={active === 1 ? 6 : 4.5} fill="#FCBD00" stroke="#1D1D1D" strokeWidth="1" />
              <circle cx="18" cy="-18" r={active === 1 ? 6 : 4.5} fill="#FCBD00" stroke="#1D1D1D" strokeWidth="1" />
              <text x="0" y="92" textAnchor="middle" fontSize="12" fill="#1D1D1D" fontWeight="600">
                {t.flowerA}
              </text>
              <text x="-44" y="-32" textAnchor="middle" fontSize="11" fill="#525252">
                {t.anther}
              </text>
            </g>

            {/* Flight Path Curve */}
            <path
              d="M 175 110 C 260 35, 380 35, 465 110"
              fill="none"
              stroke={active >= 2 ? '#1D1D1D' : '#D4D4CE'}
              strokeWidth="2"
              strokeDasharray="6 6"
            />

            {/* Floating Pollen Particles on Transfer */}
            {active >= 2 && (
              <g fill="#FCBD00" stroke="#1D1D1D" strokeWidth="0.7">
                <circle cx="255" cy="70" r="3.5" />
                <circle cx="320" cy="54" r="4" />
                <circle cx="385" cy="68" r="3.5" />
              </g>
            )}

            {/* Stylized Scientific Bee Icon moving along path */}
            <g
              transform={
                active === 0
                  ? 'translate(90, 95)'
                  : active === 1
                  ? 'translate(150, 108)'
                  : active === 2
                  ? 'translate(320, 52)'
                  : 'translate(490, 108)'
              }
              style={{ transition: 'transform 350ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              {/* Wings */}
              <ellipse cx="-8" cy="-12" rx="10" ry="5" fill="#FFFFFF" stroke="#1D1D1D" strokeWidth="1.2" transform="rotate(-25 -8 -12)" />
              <ellipse cx="6" cy="-12" rx="9" ry="4.5" fill="#FFFFFF" stroke="#1D1D1D" strokeWidth="1.2" transform="rotate(20 6 -12)" />
              {/* Body */}
              <ellipse cx="0" cy="0" rx="16" ry="9" fill="#FCBD00" stroke="#1D1D1D" strokeWidth="1.8" />
              <line x1="-5" y1="-8" x2="-5" y2="8" stroke="#1D1D1D" strokeWidth="3" />
              <line x1="4" y1="-8.5" x2="4" y2="8.5" stroke="#1D1D1D" strokeWidth="3" />
              <circle cx="14" cy="-2" r="5" fill="#1D1D1D" />
              {/* Pollen basket highlight */}
              {active >= 1 && (
                <circle cx="-1" cy="10" r="4" fill="#FCBD00" stroke="#1D1D1D" strokeWidth="1" />
              )}
            </g>

            {/* Flower B */}
            <g transform="translate(490, 145)">
              <line x1="0" y1="15" x2="0" y2="70" stroke="#1D1D1D" strokeWidth="2.5" />
              <ellipse cx="-26" cy="-12" rx="22" ry="11" fill="#FAF9F6" stroke="#1D1D1D" strokeWidth="1.5" transform="rotate(-25 -26 -12)" />
              <ellipse cx="26" cy="-12" rx="22" ry="11" fill="#FAF9F6" stroke="#1D1D1D" strokeWidth="1.5" transform="rotate(25 26 -12)" />
              <ellipse cx="0" cy="-26" rx="12" ry="22" fill="#FAF9F6" stroke="#1D1D1D" strokeWidth="1.5" />
              <ellipse cx="0" cy="8" rx="16" ry="10" fill={active === 3 ? '#FCBD00' : '#FFF4C2'} stroke="#1D1D1D" strokeWidth="1.5" />
              {/* Central Stigma */}
              <line x1="0" y1="2" x2="0" y2="-22" stroke="#1D1D1D" strokeWidth="2" />
              <ellipse cx="0" cy="-24" rx="7" ry="4" fill={active === 3 ? '#FCBD00' : '#1D1D1D'} stroke="#1D1D1D" strokeWidth="1" />
              {active === 3 && (
                <g>
                  <circle cx="-3" cy="-28" r="2.5" fill="#FCBD00" stroke="#1D1D1D" strokeWidth="0.6" />
                  <circle cx="3" cy="-27" r="2.5" fill="#FCBD00" stroke="#1D1D1D" strokeWidth="0.6" />
                </g>
              )}
              <text x="0" y="92" textAnchor="middle" fontSize="12" fill="#1D1D1D" fontWeight="600">
                {t.flowerB}
              </text>
              <text x="38" y="-32" textAnchor="middle" fontSize="11" fill="#525252">
                {t.stigma}
              </text>
            </g>
          </svg>
        </div>

        {/* Active Stage Explanation */}
        <div className="lg:col-span-4 space-y-4">
          <div className="text-xs font-semibold text-[#525252] tabular-nums">
            {current.num} / 04
          </div>
          <h4 className="text-xl font-bold text-[#1D1D1D]">{current.label[locale]}</h4>
          <p className="text-[15px] text-[#525252] leading-relaxed">{current.detail[locale]}</p>
        </div>
      </div>
    </div>
  );
}
