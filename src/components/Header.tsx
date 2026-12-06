import { ShoppingBag } from 'lucide-react';
import { RESTAURANT } from '../data/menu';
import type { Language } from '../data/menu';
import { UI_TEXT } from '../i18n/translations';

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({ lang, onToggleLang, cartCount, onOpenCart }: HeaderProps) {
  const t = UI_TEXT[lang];

  return (
    <header className="sticky top-0 z-30 bg-[#FAFAFA]/95 backdrop-blur-md border-b border-[#E4E7E4]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line restaurant wordmark */}
        <a
          href="#home"
          className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[#133C2E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#133C2E]"
        >
          {RESTAURANT.name[lang]}
        </a>

        {/* Zone 2: Clean single-line navigation links + language toggle */}
        <nav
          aria-label="Primary"
          className="flex items-center gap-4 sm:gap-7 text-sm font-medium text-[#5C635E]"
        >
          <a
            href="#home"
            className="hidden md:inline-block hover:text-[#133C2E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navHome}
          </a>
          <a
            href="#menu"
            className="hidden md:inline-block hover:text-[#133C2E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navMenu}
          </a>
          <a
            href="#contact"
            className="hidden md:inline-block hover:text-[#133C2E] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {t.navContact}
          </a>
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'en' ? 'Switch language to Khmer' : 'Switch language to English'}
            className="min-h-[44px] px-2.5 text-sm font-medium text-[#181A18] hover:text-[#133C2E] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133C2E] rounded-lg"
          >
            <span className={lang === 'en' ? 'font-semibold text-[#133C2E]' : 'text-[#5C635E]'}>
              EN
            </span>
            <span className="mx-1.5 text-[#C5CBC6]" aria-hidden="true">
              /
            </span>
            <span
              className={`font-khmer ${
                lang === 'km' ? 'font-semibold text-[#133C2E]' : 'text-[#5C635E]'
              }`}
            >
              ខ្មែរ
            </span>
          </button>
        </nav>

        {/* Zone 3: Single primary action (Order Bag) */}
        <button
          type="button"
          onClick={onOpenCart}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#133C2E] text-white text-sm font-semibold hover:bg-[#0D2B21] active:scale-[0.98] transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133C2E]"
        >
          <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.bag}</span>
          <span className="tabular-nums text-xs font-bold bg-white/15 px-1.5 py-0.5 rounded-md min-w-[22px] text-center">
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
}
