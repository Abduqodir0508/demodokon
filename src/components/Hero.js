'use client';

import { ArrowDownRight, Send, Truck } from 'lucide-react';
import { STORE_INFO } from '@/data/mockData';

export default function Hero({ onScrollToCatalog }) {
  return (
    <section className="border-b border-sand dark:border-dark-border bg-ivory/70 dark:bg-dark-surface/40 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
        <div className="max-w-3xl">
          {/* Delivery Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gold/40 bg-gold/10 text-charcoal dark:text-[#F3F0EA] text-[11px] sm:text-xs font-medium tracking-wide mb-5 sm:mb-6">
            <Truck className="w-3.5 h-3.5 text-gold shrink-0" strokeWidth={1.9} />
            <span>{STORE_INFO.deliveryBadge}</span>
          </div>

          {/* Headline */}
          <h1 className="font-serif text-[2rem] leading-[1.12] sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.02em] text-charcoal dark:text-[#F5F2EC] mb-4 sm:mb-5">
            Reels&apos;da ko&apos;ring — <br className="hidden sm:block" />
            <span className="italic font-normal text-neutral-700 dark:text-neutral-300">
              2 bosishda buyurtma bering
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-xl mb-7 sm:mb-8">
            Sifatli kiyim, poyabzal va aksessuarlarning tanlangan kolleksiyasi.
            Kerakli o&apos;lcham va rangni tanlang — buyurtmangiz darhol operatorga yetib boradi.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={onScrollToCatalog}
              className="min-h-[48px] px-7 rounded-full bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal text-sm font-medium tracking-wide inline-flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all"
            >
              <span>Katalogni ko&apos;rish</span>
              <ArrowDownRight className="w-4 h-4" strokeWidth={1.9} />
            </button>

            <a
              href={STORE_INFO.botUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-7 rounded-full bg-white dark:bg-dark-surface border border-sand dark:border-dark-border text-charcoal dark:text-[#F3F0EA] text-sm font-medium tracking-wide inline-flex items-center justify-center gap-2 hover:border-gold dark:hover:border-gold active:scale-[0.99] transition-all"
            >
              <Send className="w-4 h-4 text-gold" strokeWidth={1.8} />
              <span>Telegram botga o&apos;tish</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
