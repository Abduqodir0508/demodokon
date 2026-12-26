'use client';

export default function CategoryPills({ categories, activeCategory, onSelect, productCount }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4 sm:py-5">
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 w-full">
        {categories.map((category) => {
          const isActive = category === activeCategory;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelect(category)}
              className={`min-h-[44px] px-5 rounded-full text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap shrink-0 transition-all border ${
                isActive
                  ? 'bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal border-gold shadow-sm'
                  : 'bg-white dark:bg-dark-surface text-neutral-700 dark:text-neutral-300 border-sand dark:border-dark-border hover:border-gold/60'
              }`}
            >
              {isActive && (
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-gold mr-2 align-middle" />
              )}
              {category}
            </button>
          );
        })}
      </div>

      <span className="hidden lg:inline-block text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap shrink-0 tracking-wider uppercase">
        {productCount} ta mahsulot
      </span>
    </div>
  );
}
