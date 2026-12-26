'use client';

import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { formatUZS } from '@/lib/formatters';

export default function ProductCard({ product, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: selectedSize,
      color: selectedColor.name,
      colorHex: selectedColor.hex,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article className="group flex flex-col bg-white dark:bg-dark-surface border border-sand dark:border-dark-border rounded-2xl overflow-hidden transition-colors duration-300 hover:border-gold/60">
      {/* Product Image */}
      <div className="relative aspect-[4/5] bg-[#F3EFE8] dark:bg-dark-elevated overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {product.badge && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-gold text-white text-[10px] font-semibold tracking-[0.12em] uppercase">
            {product.badge}
          </span>
        )}
      </div>

      {/* Product Details */}
      <div className="flex flex-col flex-1 p-3 sm:p-4">
        <div className="mb-2">
          <p className="text-[10px] uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400 mb-0.5">
            {product.category}
          </p>
          <h3 className="text-[13px] sm:text-[15px] font-medium text-charcoal dark:text-[#F5F2EC] leading-snug line-clamp-2 min-h-[2.3em]">
            {product.name}
          </h3>
          <p className="hidden sm:block text-xs text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-1">
            {product.subtitle}
          </p>
        </div>

        {/* Price */}
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-3">
          <span className="text-sm sm:text-base font-semibold text-charcoal dark:text-[#F5F2EC] tabular-nums">
            {formatUZS(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-[11px] sm:text-xs text-neutral-400 line-through tabular-nums">
              {formatUZS(product.oldPrice)}
            </span>
          )}
        </div>

        {/* Color Swatches */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5">
            {product.colors.map((color) => {
              const isSelected = selectedColor.name === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  title={color.name}
                  aria-label={`Rang: ${color.name}`}
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    isSelected
                      ? 'ring-2 ring-gold ring-offset-2 ring-offset-white dark:ring-offset-dark-surface'
                      : 'ring-1 ring-sand dark:ring-dark-border hover:ring-neutral-400'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/10"
                    style={{ backgroundColor: color.hex }}
                  />
                </button>
              );
            })}
          </div>
          <span className="hidden sm:inline text-[11px] text-neutral-500 dark:text-neutral-400 truncate max-w-[90px]">
            {selectedColor.name}
          </span>
        </div>

        {/* Size / Variant Selector */}
        <div className="flex flex-wrap gap-1 mb-3">
          {product.sizes.map((size) => {
            const isSelected = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`min-w-[32px] h-7 px-2 rounded-lg text-[11px] font-medium transition-all border ${
                  isSelected
                    ? 'bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal border-charcoal dark:border-[#F3F0EA]'
                    : 'bg-transparent text-neutral-600 dark:text-neutral-300 border-sand dark:border-dark-border hover:border-gold/70'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>

        {/* Add to Cart CTA */}
        <button
          type="button"
          onClick={handleAdd}
          className={`mt-auto w-full min-h-[44px] px-3 rounded-xl text-xs sm:text-[13px] font-medium tracking-wide inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
            justAdded
              ? 'bg-gold text-white'
              : 'bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal hover:opacity-90'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4" strokeWidth={2.2} />
              <span>Qo&apos;shildi</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" strokeWidth={2} />
              <span>Savatga qo&apos;shish</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
