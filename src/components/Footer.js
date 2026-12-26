import { Send, Truck, ShieldCheck } from 'lucide-react';
import { STORE_INFO } from '@/data/mockData';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-sand dark:border-dark-border bg-ivory/60 dark:bg-dark-surface/40 pb-safe transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-lg font-semibold tracking-[0.14em] text-charcoal dark:text-[#F5F2EC] mb-1.5">
              {STORE_INFO.name}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-gold" />
                {STORE_INFO.deliveryBadge}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-gold" />
                Sifat kafolati
              </span>
            </div>
          </div>

          <a
            href={STORE_INFO.botUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-5 rounded-full bg-white dark:bg-dark-surface border border-sand dark:border-dark-border text-xs font-medium text-charcoal dark:text-[#F3F0EA] inline-flex items-center gap-2 hover:border-gold transition-colors"
          >
            <Send className="w-3.5 h-3.5 text-gold" />
            <span>@{STORE_INFO.botUsername}</span>
          </a>
        </div>

        <div className="mt-8 pt-6 border-t border-sand/70 dark:border-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
          <p>© {new Date().getFullYear()} {STORE_INFO.name}. Barcha huquqlar himoyalangan.</p>
          <p>Next.js • Tailwind CSS • Telegram Mini App Demo</p>
        </div>
      </div>
    </footer>
  );
}
