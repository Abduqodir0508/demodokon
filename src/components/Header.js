'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, ShoppingBag, Sun, Moon, X } from 'lucide-react';
import { STORE_INFO } from '@/data/mockData';

export default function Header({
  searchQuery,
  onSearchChange,
  cartCount,
  onOpenCart,
  isDark,
  onToggleTheme,
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  const handleCloseSearch = () => {
    setSearchOpen(false);
    onSearchChange('');
  };

  return (
    <header className="sticky top-0 z-40 pt-safe border-b border-sand dark:border-dark-border bg-cream/90 dark:bg-dark-bg/90 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <a
          href="#"
          className={`flex items-center gap-2 shrink-0 group ${searchOpen ? 'hidden sm:flex' : 'flex'}`}
          aria-label={STORE_INFO.name}
        >
          <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] text-charcoal dark:text-[#F5F2EC]">
            {STORE_INFO.name}
          </span>
          <span className="hidden md:inline-block w-1.5 h-1.5 rounded-full bg-gold" />
        </a>

        {/* Desktop Search Input */}
        <div className="hidden md:flex flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-neutral-500 dark:text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Mahsulot qidirish..."
              className="w-full h-11 pl-10 pr-9 rounded-full bg-white dark:bg-dark-surface border border-sand dark:border-dark-border text-sm text-charcoal dark:text-[#F3F0EA] placeholder:text-neutral-400 focus:outline-none focus:border-gold dark:focus:border-gold transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full text-neutral-500 hover:text-charcoal dark:hover:text-white"
                aria-label="Qidiruvni tozalash"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Expanded Search Bar */}
        {searchOpen && (
          <div className="flex md:hidden flex-1 items-center gap-2 animate-fade-in">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Qidirish..."
                className="w-full h-11 pl-10 pr-9 rounded-full bg-white dark:bg-dark-surface border border-sand dark:border-dark-border text-sm text-charcoal dark:text-[#F3F0EA] placeholder:text-neutral-400 focus:outline-none focus:border-gold"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-neutral-500"
                  aria-label="Tozalash"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleCloseSearch}
              className="h-11 px-3 text-xs font-medium uppercase tracking-wider text-neutral-600 dark:text-neutral-300"
            >
              Yopish
            </button>
          </div>
        )}

        {/* Right Actions */}
        <div className={`flex items-center gap-1.5 sm:gap-2 shrink-0 ${searchOpen ? 'hidden sm:flex' : 'flex'}`}>
          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="md:hidden w-11 h-11 rounded-full flex items-center justify-center text-charcoal dark:text-[#F3F0EA] hover:bg-sand/50 dark:hover:bg-dark-elevated transition-colors"
            aria-label="Qidirish"
          >
            <Search className="w-[19px] h-[19px]" strokeWidth={1.7} />
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-11 h-11 rounded-full flex items-center justify-center text-charcoal dark:text-[#F3F0EA] hover:bg-sand/50 dark:hover:bg-dark-elevated transition-colors border border-transparent hover:border-sand dark:hover:border-dark-border"
            aria-label={isDark ? 'Yorug‘ rejimga o‘tish' : 'Tungi rejimga o‘tish'}
            title={isDark ? 'Yorug‘ rejim' : 'Tungi rejim'}
          >
            {isDark ? (
              <Sun className="w-[19px] h-[19px] text-gold" strokeWidth={1.7} />
            ) : (
              <Moon className="w-[19px] h-[19px]" strokeWidth={1.7} />
            )}
          </button>

          {/* Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="relative h-11 min-w-[44px] px-3 rounded-full flex items-center justify-center gap-2 bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal hover:opacity-90 active:scale-[0.98] transition-all"
            aria-label={`Savat, ${cartCount} ta mahsulot`}
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.8} />
            <span className="hidden sm:inline text-xs font-medium tracking-wider uppercase">
              Savat
            </span>
            {cartCount > 0 && (
              <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-gold text-white text-[11px] font-semibold flex items-center justify-center leading-none">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
