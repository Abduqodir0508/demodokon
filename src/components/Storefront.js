'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '@/data/mockData';
import { formatUZS, generateOrderId, formatOrderMessage } from '@/lib/formatters';
import Header from './Header';
import Hero from './Hero';
import CategoryPills from './CategoryPills';
import ProductGrid from './ProductGrid';
import CartDrawer from './CartDrawer';
import OrderPreviewModal from './OrderPreviewModal';
import Footer from './Footer';

export default function Storefront() {
  const [activeCategory, setActiveCategory] = useState('Hammasi');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState(null);
  const [tgWebApp, setTgWebApp] = useState(null);
  const [tgUser, setTgUser] = useState(null);

  const catalogRef = useRef(null);

  // Load saved cart & theme on mount
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('dd-theme');
      if (savedTheme === 'dark') {
        setIsDark(true);
        document.documentElement.classList.add('dark');
      }
      const savedCart = localStorage.getItem('dd-cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist cart
  useEffect(() => {
    try {
      localStorage.setItem('dd-cart', JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  // Toggle theme
  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('dd-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('dd-theme', 'light');
      }
      return next;
    });
  }, []);

  // Detect & initialize Telegram WebApp
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tg = window.Telegram?.WebApp;
    if (tg && tg.initData !== undefined) {
      tg.ready();
      tg.expand();
      setTgWebApp(tg);
      if (tg.initDataUnsafe?.user) {
        setTgUser(tg.initDataUnsafe.user);
      }
      if (tg.colorScheme === 'dark' && !localStorage.getItem('dd-theme')) {
        setIsDark(true);
        document.documentElement.classList.add('dark');
      }
    }
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  // Sync Telegram MainButton when running inside Telegram Mini App
  useEffect(() => {
    if (!tgWebApp?.MainButton) return;
    const mainBtn = tgWebApp.MainButton;

    const handleMainClick = () => {
      setCartOpen(true);
    };

    if (cartCount > 0 && !cartOpen && !orderResult) {
      mainBtn.setText(`Savatni ochish • ${formatUZS(cartSubtotal)}`);
      mainBtn.color = '#141414';
      mainBtn.textColor = '#FFFFFF';
      mainBtn.show();
      mainBtn.onClick(handleMainClick);
    } else {
      mainBtn.hide();
    }

    return () => {
      mainBtn.offClick(handleMainClick);
    };
  }, [tgWebApp, cartCount, cartSubtotal, cartOpen, orderResult]);

  // Filter products
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        activeCategory === 'Hammasi' ||
        (activeCategory === 'Yangiliklar'
          ? Boolean(product.isNew)
          : product.category === activeCategory);

      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.subtitle.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  // Cart handlers
  const handleAddToCart = useCallback(
    (entry) => {
      const key = `${entry.id}_${entry.size}_${entry.color}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, qty: item.qty + 1 } : item
          );
        }
        return [...prev, { ...entry, key, qty: 1 }];
      });
      try {
        tgWebApp?.HapticFeedback?.impactOccurred('light');
      } catch {
        // Ignore haptic errors
      }
    },
    [tgWebApp]
  );

  const handleUpdateQty = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleScrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetFilters = () => {
    setActiveCategory('Hammasi');
    setSearchQuery('');
  };

  // Submit order
  const handleSubmitOrder = async (customer) => {
    setIsSubmitting(true);

    const order = {
      orderId: generateOrderId(),
      customer,
      items: cart.map(({ id, name, price, qty, size, color }) => ({
        id,
        name,
        price,
        qty,
        size,
        color,
      })),
      total: cartSubtotal,
      source: tgWebApp?.initData ? 'telegram_webapp' : 'web',
      telegramUserId: tgUser?.id || null,
      telegramUsername: tgUser?.username || null,
    };

    try {
      // If opened inside Telegram Mini App, try sendData if supported (reply keyboard launch)
      const isInlineLaunch = Boolean(tgWebApp?.initDataUnsafe?.query_id);
      if (tgWebApp?.initData && typeof tgWebApp.sendData === 'function' && !isInlineLaunch) {
        try {
          tgWebApp.sendData(JSON.stringify(order));
          setCart([]);
          setCartOpen(false);
          setOrderResult({
            orderId: order.orderId,
            delivered: true,
            simulated: false,
            messageText: formatOrderMessage(order),
          });
          setIsSubmitting(false);
          return;
        } catch {
          // Fall through to POST /api/order
        }
      }

      const res = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });

      const data = await res.json();
      const messageText = data.messageText || formatOrderMessage(order);

      setCart([]);
      setCartOpen(false);
      setOrderResult({
        orderId: data.orderId || order.orderId,
        delivered: Boolean(data.delivered),
        simulated: Boolean(data.simulated),
        messageText,
      });

      try {
        tgWebApp?.HapticFeedback?.notificationOccurred('success');
      } catch {
        // Ignore haptic errors
      }
    } catch {
      setCart([]);
      setCartOpen(false);
      setOrderResult({
        orderId: order.orderId,
        delivered: false,
        simulated: true,
        messageText: formatOrderMessage(order),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const defaultTelegramName = tgUser
    ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ')
    : '';

  const showStickyMobileBar = cartCount > 0 && !cartOpen && !orderResult && !tgWebApp?.initData;

  return (
    <div className="min-h-dvh flex flex-col">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      <main className={`flex-1 ${showStickyMobileBar ? 'pb-24 sm:pb-0' : ''}`}>
        <Hero onScrollToCatalog={handleScrollToCatalog} />

        {/* Catalog Section */}
        <section
          ref={catalogRef}
          id="katalog"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-8 scroll-mt-16"
        >
          <div className="flex items-end justify-between gap-4 mb-1">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-gold font-medium mb-1">
                Kolleksiya
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-charcoal dark:text-[#F5F2EC]">
                Katalog
              </h2>
            </div>
            <span className="lg:hidden text-[11px] text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
              {filteredProducts.length} ta
            </span>
          </div>

          <CategoryPills
            categories={CATEGORIES}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
            productCount={filteredProducts.length}
          />

          <div className="mt-2 sm:mt-4">
            <ProductGrid
              products={filteredProducts}
              onAddToCart={handleAddToCart}
              onResetFilters={handleResetFilters}
            />
          </div>
        </section>
      </main>

      <Footer />

      {/* Sticky Bottom Checkout Bar on Mobile (regular browser) */}
      {showStickyMobileBar && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 px-4 pt-3 pb-safe bg-gradient-to-t from-cream via-cream/95 to-transparent dark:from-dark-bg dark:via-dark-bg/95">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full min-h-[52px] px-5 rounded-2xl bg-charcoal dark:bg-[#F3F0EA] text-white dark:text-charcoal shadow-xl flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-2.5">
              <span className="relative flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" strokeWidth={1.8} />
                <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              </span>
              <span className="text-sm font-medium ml-1">Savatni ko&apos;rish</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold tabular-nums">
                {formatUZS(cartSubtotal)}
              </span>
              <ArrowRight className="w-4 h-4 text-gold" />
            </div>
          </button>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onSubmitOrder={handleSubmitOrder}
        isSubmitting={isSubmitting}
        defaultName={defaultTelegramName}
      />

      {/* Simulated Telegram Admin Message Preview Modal */}
      <OrderPreviewModal
        result={orderResult}
        onClose={() => setOrderResult(null)}
      />
    </div>
  );
}
