'use client';

import ProductCard from './ProductCard';

export default function ProductGrid({ products, onAddToCart, onResetFilters }) {
  if (!products.length) {
    return (
      <div className="py-16 sm:py-24 text-center border border-dashed border-sand dark:border-dark-border rounded-2xl bg-white/50 dark:bg-dark-surface/40">
        <p className="font-serif text-xl text-charcoal dark:text-[#F5F2EC] mb-2">
          Mahsulot topilmadi
        </p>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
          Qidiruv so&apos;zini o&apos;zgartiring yoki boshqa kategoriyani tanlang.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="min-h-[44px] px-6 rounded-full bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal text-xs font-medium uppercase tracking-wider hover:opacity-90 transition-opacity"
        >
          Barchasini ko&apos;rsatish
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
      ))}
    </div>
  );
}
