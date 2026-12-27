import { AlertTriangle } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';
import { EditorialImage } from '../components/EditorialImage';
import { SeoHead } from '../components/SeoHead';
import { ShareButton } from '../components/ShareButton';
import { useRouter } from '../contexts/LocaleContext';
import { BEE_PRODUCTS_DATA } from '../data/editorialContent';
import { UI_DICT } from '../i18n/translations';

export function BeeProductsPage() {
  const { locale, slug, navigate } = useRouter();
  const t = UI_DICT[locale];

  const active =
    BEE_PRODUCTS_DATA.find((p) => p.slug === slug) || BEE_PRODUCTS_DATA[0];

  return (
    <div className="bg-white py-12 lg:py-16">
      <SeoHead
        title={`${active.name[locale]} | ${t.nav.beeProducts} – TANEEN`}
        description={active.summary[locale]}
        image={active.image}
      />

      <div className="max-w-[1380px] mx-auto px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: t.nav.beeProducts, path: 'bee-products' },
            ...(slug ? [{ label: active.name[locale] }] : []),
          ]}
        />

        <div className="border-b border-[#E5E5E0] pb-8 mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-[#1D1D1D] font-editorial mb-3">
            {t.nav.beeProducts}
          </h1>
          <p className="text-base text-[#525252] max-w-2xl leading-relaxed">
            {t.home.productsSubtitle}
          </p>
        </div>

        {/* Interactive Product Selector Tabs */}
        <div
          className="flex flex-nowrap sm:flex-wrap overflow-x-auto gap-2 mb-8 sm:mb-12 border-b-2 border-[#1D1D1D] pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
          role="tablist"
        >
          {BEE_PRODUCTS_DATA.map((product, idx) => {
            const selected = product.slug === active.slug;
            return (
              <button
                key={product.slug}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => navigate(`bee-products/${product.slug}`)}
                className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-full border-2 transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? 'bg-[#FCBD00] text-[#1D1D1D] border-[#1D1D1D]'
                    : 'bg-white text-[#1D1D1D]/75 border-[#E5E5E0] hover:text-[#1D1D1D] hover:border-[#1D1D1D]'
                }`}
              >
                <span className="tabular-nums opacity-70 me-1.5">0{idx + 1}</span>
                {product.name[locale]}
              </button>
            );
          })}
        </div>

        {/* Product Detail Editorial Canvas */}
        <article className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <EditorialImage
              src={active.image}
              alt={active.name[locale]}
              aspectClass="aspect-[4/3]"
              className="border border-[#E5E5E0]"
            />
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-[#1D1D1D] font-editorial mb-2">
                  {active.name[locale]}
                </h2>
                <p className="text-base text-[#525252]">{active.subtitle[locale]}</p>
              </div>
              <ShareButton title={active.name[locale]} />
            </div>

            <p className="text-[16px] text-[#1D1D1D] leading-[1.85] max-w-2xl">
              {active.summary[locale]}
            </p>

            <div className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
              {active.sections.map((section, idx) => (
                <div key={idx} className="py-6 space-y-2">
                  <h3 className="text-lg font-bold text-[#1D1D1D]">
                    {section.heading[locale]}
                  </h3>
                  <p className="text-[15px] text-[#525252] leading-[1.8] max-w-2xl">
                    {section.body[locale]}
                  </p>
                </div>
              ))}
            </div>

            {/* Scientific Evidence & Safety Warning Box */}
            <div
              className={`border p-6 flex items-start gap-3.5 ${
                active.slug === 'bee-venom'
                  ? 'bg-[#FFF8E1] border-[#1D1D1D]'
                  : 'bg-[#FAF9F6] border-[#E5E5E0]'
              }`}
            >
              <AlertTriangle size={20} className="shrink-0 mt-0.5 text-[#1D1D1D]" />
              <p className="text-sm text-[#1D1D1D] leading-relaxed">
                {active.safetyNote[locale]}
              </p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
