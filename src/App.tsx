import { useEffect, useMemo, useState } from 'react';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import { MENU_ITEMS } from './data/menu';
import type { Language, MenuCategoryId, MenuItem } from './data/menu';
import { UI_TEXT, formatUSD } from './i18n/translations';
import type { CartEntry } from './i18n/translations';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { ContactSection } from './components/ContactSection';
import { CartCheckoutSheet } from './components/CartCheckoutSheet';
import { AskMenuDrawer } from './components/AskMenuDrawer';

const CART_STORAGE_KEY = 'sovann_kitchen_cart_v1';
const LANG_STORAGE_KEY = 'sovann_kitchen_lang_v1';

function loadInitialCart(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};

    // Reconcile against current menu.js (drop removed or sold-out items)
    const validIds = new Set(MENU_ITEMS.filter((i) => !i.soldOut).map((i) => i.id));
    const cleaned: Record<string, number> = {};
    for (const [id, qty] of Object.entries(parsed as Record<string, unknown>)) {
      if (validIds.has(id) && typeof qty === 'number' && Number.isInteger(qty) && qty > 0) {
        cleaned[id] = Math.min(qty, 99);
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

function loadInitialLang(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'km' ? 'km' : 'en';
  } catch {
    return 'en';
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(loadInitialLang);
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartQuantities, setCartQuantities] = useState<Record<string, number>>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Persist cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartQuantities));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartQuantities]);

  // Persist language & sync <html lang="..."> for Noto Serif Khmer typography
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const cartEntries: CartEntry[] = useMemo(() => {
    return MENU_ITEMS.filter((item) => !item.soldOut && (cartQuantities[item.id] ?? 0) > 0).map(
      (item) => ({
        item,
        quantity: cartQuantities[item.id],
      })
    );
  }, [cartQuantities]);

  const totalItems = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartEntries]
  );

  const subtotalUSD = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.item.priceUSD * entry.quantity, 0),
    [cartEntries]
  );

  const handleAddToCart = (item: MenuItem) => {
    if (item.soldOut) return;
    setCartQuantities((prev) => ({
      ...prev,
      [item.id]: Math.min((prev[item.id] ?? 0) + 1, 99),
    }));
  };

  const handleUpdateQuantity = (itemId: string, delta: number) => {
    setCartQuantities((prev) => {
      const nextQty = (prev[itemId] ?? 0) + delta;
      if (nextQty <= 0) {
        const rest = { ...prev };
        delete rest[itemId];
        return rest;
      }
      return { ...prev, [itemId]: Math.min(nextQty, 99) };
    });
  };

  const handleRemoveItem = (itemId: string) => {
    setCartQuantities((prev) => {
      const rest = { ...prev };
      delete rest[itemId];
      return rest;
    });
  };

  const handleClearCart = () => {
    setCartQuantities({});
  };

  const t = UI_TEXT[lang];

  return (
    <div lang={lang} className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#181A18]">
      <Header
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'km' : 'en'))}
        cartCount={totalItems}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1 pb-24 sm:pb-16">
        <HeroSection lang={lang} onOpenAiChat={() => setIsAiOpen(true)} />

        <MenuSection
          lang={lang}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          cartQuantities={cartQuantities}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
        />

        <ContactSection lang={lang} />
      </main>

      {/* Compact thumb-zone floating controls (stays within 15% mobile sticky budget) */}
      <div className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:bottom-6 z-40 pointer-events-none flex items-center justify-end gap-2.5">
        {totalItems > 0 && (
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="pointer-events-auto flex-1 sm:flex-none min-h-[50px] px-4 sm:px-5 py-2.5 rounded-2xl bg-[#133C2E] text-white shadow-lg shadow-[#133C2E]/20 hover:bg-[#0D2B21] active:scale-[0.98] transition-all flex items-center justify-between sm:justify-center gap-3 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.viewCart}</span>
              <span className="text-white/75 text-xs font-medium tabular-nums">
                ({t.itemsCount(totalItems)})
              </span>
            </span>
            <span className="text-sm font-bold tabular-nums whitespace-nowrap">
              {formatUSD(subtotalUSD)}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsAiOpen(true)}
          aria-label={t.askMenu}
          className="pointer-events-auto min-h-[50px] px-4 py-2.5 rounded-2xl bg-white text-[#133C2E] border border-[#D4DBD6] shadow-lg shadow-black/10 hover:bg-[#F4F8F5] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 text-[#C98A1C] shrink-0" aria-hidden="true" />
          <span className={`text-sm font-semibold ${totalItems > 0 ? 'hidden sm:inline' : ''}`}>
            {t.askMenu}
          </span>
        </button>
      </div>

      <CartCheckoutSheet
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        lang={lang}
        entries={cartEntries}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <AskMenuDrawer isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} lang={lang} />
    </div>
  );
}
