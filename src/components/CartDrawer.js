'use client';

import { useState, useEffect } from 'react';
import { X, Minus, Plus, Trash2, ShoppingBag, Send, Loader2 } from 'lucide-react';
import { CITIES } from '@/data/mockData';
import { formatUZS } from '@/lib/formatters';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onSubmitOrder,
  isSubmitting,
  defaultCity,
  defaultName,
}) {
  const [city, setCity] = useState(defaultCity || CITIES[0]);
  const [name, setName] = useState(defaultName || '');
  const [phone, setPhone] = useState('+998 ');
  const [error, setError] = useState('');

  useEffect(() => {
    if (defaultName && !name) {
      setName(defaultName);
    }
  }, [defaultName, name]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setError('');
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/[^\d+]/g, '');

    if (!cleanName) {
      setError("Iltimos, ismingizni kiriting.");
      return;
    }
    if (cleanPhone.length < 9) {
      setError("Iltimos, telefon raqamingizni to'liq kiriting.");
      return;
    }

    setError('');
    onSubmitOrder({
      name: cleanName,
      phone: phone.trim(),
      city,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end" role="dialog" aria-modal="true" aria-label="Savat">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />

      {/* Bottom Sheet (mobile) / Slide-Over (desktop) */}
      <div className="relative z-10 w-full md:w-[440px] max-h-[92dvh] md:max-h-dvh md:h-dvh bg-white dark:bg-dark-surface border-t md:border-t-0 md:border-l border-sand dark:border-dark-border rounded-t-3xl md:rounded-none flex flex-col animate-sheet-up shadow-2xl">
        {/* Mobile grab handle */}
        <div className="md:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-10 h-1 rounded-full bg-sand dark:bg-dark-border" />
        </div>

        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-sand dark:border-dark-border flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-serif text-xl font-medium text-charcoal dark:text-[#F5F2EC]">
              Savat
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {items.reduce((sum, i) => sum + i.qty, 0)} ta mahsulot tanlangan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-full flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:bg-cream dark:hover:bg-dark-elevated transition-colors"
            aria-label="Savatni yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-cream dark:bg-dark-elevated border border-sand dark:border-dark-border flex items-center justify-center mb-4">
              <ShoppingBag className="w-7 h-7 text-neutral-400" strokeWidth={1.5} />
            </div>
            <p className="font-serif text-lg text-charcoal dark:text-[#F5F2EC] mb-1">
              Savat hozircha bo&apos;sh
            </p>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-xs mb-6">
              Katalogdan yoqtirgan mahsulotingizni tanlang va savatga qo&apos;shing.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-6 rounded-full bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal text-xs font-medium uppercase tracking-wider"
            >
              Katalogga qaytish
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Cart Items */}
              <ul className="space-y-3.5">
                {items.map((item) => (
                  <li
                    key={item.key}
                    className="flex gap-3 p-2.5 rounded-2xl bg-cream/60 dark:bg-dark-elevated/60 border border-sand/80 dark:border-dark-border"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-24 rounded-xl object-cover bg-[#F4F0E8] shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-medium text-charcoal dark:text-[#F5F2EC] leading-snug line-clamp-1">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            className="w-7 h-7 -mr-1 -mt-1 flex items-center justify-center rounded-full text-neutral-400 hover:text-red-500 transition-colors shrink-0"
                            aria-label="O'chirish"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 flex items-center gap-1.5">
                          <span
                            className="inline-block w-2.5 h-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          <span>{item.color}</span>
                          <span>•</span>
                          <span>{item.size}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2">
                        <div className="inline-flex items-center border border-sand dark:border-dark-border rounded-full bg-white dark:bg-dark-surface">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            className="w-9 h-9 flex items-center justify-center text-charcoal dark:text-[#F3F0EA] hover:text-gold transition-colors"
                            aria-label="Kamaytirish"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            className="w-9 h-9 flex items-center justify-center text-charcoal dark:text-[#F3F0EA] hover:text-gold transition-colors"
                            aria-label="Oshirish"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-xs sm:text-sm font-semibold text-charcoal dark:text-[#F5F2EC] tabular-nums">
                          {formatUZS(item.price * item.qty)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Customer Details Form */}
              <div className="pt-4 border-t border-sand dark:border-dark-border space-y-3.5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
                  Yetkazib berish ma&apos;lumotlari
                </p>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300 mb-1.5">
                    Shahar / Viloyat
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl bg-cream/60 dark:bg-dark-elevated border border-sand dark:border-dark-border text-sm text-charcoal dark:text-[#F3F0EA] focus:outline-none focus:border-gold"
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c} className="bg-white dark:bg-dark-surface">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300 mb-1.5">
                    Ismingiz
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masalan: Sardor Karimov"
                    required
                    className="w-full h-12 px-4 rounded-xl bg-cream/60 dark:bg-dark-elevated border border-sand dark:border-dark-border text-sm text-charcoal dark:text-[#F3F0EA] placeholder:text-neutral-400 focus:outline-none focus:border-gold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-300 mb-1.5">
                    Telefon raqamingiz
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    required
                    className="w-full h-12 px-4 rounded-xl bg-cream/60 dark:bg-dark-elevated border border-sand dark:border-dark-border text-sm text-charcoal dark:text-[#F3F0EA] placeholder:text-neutral-400 focus:outline-none focus:border-gold tabular-nums"
                  />
                </div>

                {error && (
                  <p className="text-xs text-red-600 dark:text-red-400 font-medium">
                    {error}
                  </p>
                )}
              </div>
            </div>

            {/* Footer / Checkout Button */}
            <div className="px-5 pt-4 pb-safe border-t border-sand dark:border-dark-border bg-white dark:bg-dark-surface shrink-0 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-500 dark:text-neutral-400">
                  Jami summa:
                </span>
                <span className="text-lg font-semibold text-charcoal dark:text-[#F5F2EC] tabular-nums">
                  {formatUZS(subtotal)}
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[50px] px-6 rounded-xl bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal text-sm font-medium tracking-wide inline-flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Yuborilmoqda...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-gold" strokeWidth={1.9} />
                    <span>Buyurtmani yuborish</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
