'use client';

import { useState } from 'react';
import { CheckCircle2, Copy, Check, X, Send, ShieldCheck } from 'lucide-react';
import { STORE_INFO } from '@/data/mockData';

export default function OrderPreviewModal({ result, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Buyurtma qabul qilindi"
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md bg-white dark:bg-dark-surface border border-sand dark:border-dark-border rounded-3xl overflow-hidden shadow-2xl animate-modal-pop">
        {/* Top Banner */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gold/15 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6 text-gold" strokeWidth={1.8} />
            </div>
            <div>
              <h3 className="font-serif text-xl font-medium text-charcoal dark:text-[#F5F2EC]">
                Buyurtma qabul qilindi!
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Buyurtma raqami: <strong className="text-charcoal dark:text-white">#{result.orderId}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-neutral-500 hover:bg-cream dark:hover:bg-dark-elevated transition-colors"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Indicator */}
        <div className="px-6 pb-4">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-cream dark:bg-dark-elevated border border-sand dark:border-dark-border text-xs text-neutral-700 dark:text-neutral-300">
            <ShieldCheck className="w-4 h-4 text-gold shrink-0" />
            <span>
              {result.delivered
                ? "Buyurtma adminning Telegram chatiga muvaffaqiyatli yuborildi."
                : "Telegram admin xabari ko'rinishi (Demo rejim — bot.js ishga tushirilganda to'g'ridan-to'g'ri yuboriladi)."}
            </span>
          </div>
        </div>

        {/* Simulated Telegram Admin Chat Preview */}
        <div className="mx-6 mb-5 rounded-2xl overflow-hidden border border-sand dark:border-dark-border bg-[#EFEAE2] dark:bg-[#111418]">
          <div className="px-3.5 py-2.5 bg-white/90 dark:bg-[#1A1E24] border-b border-sand/70 dark:border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-charcoal dark:bg-gold text-white text-[10px] font-semibold flex items-center justify-center">
                DD
              </span>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-charcoal dark:text-white">
                  @{STORE_INFO.botUsername}
                </p>
                <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
                  Admin xabarnoma ko&apos;rinishi
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-cream dark:bg-white/10 text-charcoal dark:text-white hover:opacity-80 transition-opacity"
            >
              {copied ? <Check className="w-3 h-3 text-gold" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Nusxalandi' : 'Nusxa'}</span>
            </button>
          </div>

          <div className="p-3.5">
            <div className="bg-white dark:bg-[#1E242B] rounded-2xl rounded-tl-sm px-3.5 py-3 shadow-sm">
              <pre className="whitespace-pre-wrap break-words font-sans text-[12px] leading-relaxed text-charcoal dark:text-[#ECE9E3]">
                {result.messageText}
              </pre>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex flex-col sm:flex-row gap-2.5">
          <a
            href={STORE_INFO.botUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
          >
            <Send className="w-4 h-4 text-gold" />
            <span>Botga o&apos;tish</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-5 rounded-xl border border-sand dark:border-dark-border text-charcoal dark:text-[#F3F0EA] text-xs sm:text-sm font-medium hover:border-gold transition-colors"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
}
