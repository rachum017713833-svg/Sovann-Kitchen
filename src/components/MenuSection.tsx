import { Minus, Plus, Search, X } from 'lucide-react';
import { CATEGORIES, MENU_ITEMS, getPriceKHR } from '../data/menu';
import type { Language, MenuCategoryId, MenuItem } from '../data/menu';
import { UI_TEXT, formatKHR, formatUSD, getSpiceLabel } from '../i18n/translations';
import { DishVisual } from './DishVisual';

interface MenuSectionProps {
  lang: Language;
  activeCategory: MenuCategoryId;
  onCategoryChange: (cat: MenuCategoryId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartQuantities: Record<string, number>;
  onAddToCart: (item: MenuItem) => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
}

export function MenuSection({
  lang,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  cartQuantities,
  onAddToCart,
  onUpdateQuantity,
}: MenuSectionProps) {
  const t = UI_TEXT[lang];
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      item.name.en,
      item.name.km,
      item.description.en,
      item.description.km,
      item.category,
      ...item.tags,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const getCategoryCount = (catId: MenuCategoryId) =>
    catId === 'all'
      ? MENU_ITEMS.length
      : MENU_ITEMS.filter((item) => item.category === catId).length;

  const getCategoryName = (catId: MenuItem['category']) => {
    const found = CATEGORIES.find((c) => c.id === catId);
    return found ? found.label[lang] : catId;
  };

  return (
    <section id="menu" className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A18] [text-wrap:balance]">
            {t.menuHeading}
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[#5C635E] max-w-2xl">
            {t.menuSubtitle}
          </p>
        </div>

        {/* Search box */}
        <div className="relative w-full md:w-80">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C635E]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full min-h-[46px] pl-10 pr-10 py-2.5 rounded-xl bg-white border border-[#DCE1DC] text-sm text-[#181A18] placeholder:text-[#78807A] focus:outline-none focus:border-[#133C2E] focus:ring-2 focus:ring-[#133C2E]/15 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={t.clearSearch}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#5C635E] hover:text-[#181A18] hover:bg-[#F4F5F3] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs (Functional segmented control buttons) */}
      <div
        role="tablist"
        aria-label="Menu categories"
        className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#EEF0EE]">
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category.id)}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133C2E] ${
                  isActive
                    ? 'bg-white text-[#133C2E] shadow-xs'
                    : 'text-[#5C635E] hover:text-[#181A18]'
                }`}
              >
                <span>{category.label[lang]}</span>
                <span
                  className={`ml-1.5 tabular-nums text-xs ${
                    isActive ? 'text-[#C98A1C]' : 'text-[#7B837D]'
                  }`}
                >
                  {getCategoryCount(category.id)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Grid or Empty State */}
      {filteredItems.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E4E7E4] bg-white px-6 py-12 text-center">
          <p className="font-display text-lg font-semibold text-[#181A18]">{t.noResultsTitle}</p>
          <p className="mt-1.5 text-sm text-[#5C635E]">{t.noResultsBody}</p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onCategoryChange('all');
            }}
            className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#133C2E] text-white text-sm font-semibold hover:bg-[#0D2B21] transition-colors cursor-pointer"
          >
            {t.resetFilters}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const qty = cartQuantities[item.id] ?? 0;
            const spice = getSpiceLabel(item.spiceLevel, lang);
            const priceKHR = getPriceKHR(item);
            const secondaryName = lang === 'en' ? item.name.km : item.name.en;

            return (
              <article
                key={item.id}
                className={`group flex flex-col overflow-hidden rounded-2xl bg-white border border-[#E4E7E4] transition-transform duration-200 hover:-translate-y-0.5 ${
                  item.soldOut ? 'opacity-85' : ''
                }`}
              >
                {/* Uniform 4:3 Media Container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4F5F3]">
                  <div className={item.soldOut ? 'h-full w-full grayscale-[45%]' : 'h-full w-full'}>
                    <DishVisual item={item} lang={lang} />
                  </div>

                  {item.soldOut && (
                    <div className="absolute inset-0 bg-[#181A18]/45 flex items-center justify-center p-4">
                      <span className="px-3.5 py-1.5 rounded-lg bg-white text-[#181A18] text-xs font-semibold tracking-wide">
                        {t.soldOut}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-5">
                  {/* Quiet unboxed metadata line */}
                  <div className="flex items-center gap-2 text-xs text-[#5C635E]">
                    <span>{getCategoryName(item.category)}</span>
                    {spice && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className={item.spiceLevel === 'hot' ? 'text-[#A63A24] font-medium' : ''}>
                          {spice}
                        </span>
                      </>
                    )}
                    {item.soldOut && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#A63A24]">{t.soldOut}</span>
                      </>
                    )}
                  </div>

                  {/* Dish Name + Bilingual Companion */}
                  <h3 className="mt-1.5 text-lg font-semibold leading-snug text-[#181A18]">
                    {item.name[lang]}
                  </h3>
                  <p
                    className={`mt-0.5 text-xs text-[#6B726D] ${
                      lang === 'en' ? 'font-khmer' : ''
                    }`}
                  >
                    {secondaryName}
                  </p>

                  {/* Description */}
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5C635E] flex-1">
                    {item.description[lang]}
                  </p>

                  {/* Footer: Dual Currency Price & Large Touch Action */}
                  <div className="mt-5 pt-4 border-t border-[#EFF1EF] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-lg font-bold tabular-nums text-[#181A18] leading-tight">
                        {formatUSD(item.priceUSD)}
                      </div>
                      <div className="text-xs font-medium tabular-nums text-[#5C635E] mt-0.5">
                        {formatKHR(priceKHR)}
                      </div>
                    </div>

                    {item.soldOut ? (
                      <button
                        type="button"
                        disabled
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#EEF0EE] text-[#6B726D] text-sm font-semibold cursor-not-allowed whitespace-nowrap shrink-0"
                      >
                        {t.soldOut}
                      </button>
                    ) : qty > 0 ? (
                      <div
                        className="inline-flex items-center rounded-xl border border-[#133C2E] bg-[#F4F8F5] overflow-hidden shrink-0"
                        aria-label={`Quantity for ${item.name[lang]}`}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name[lang]}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#133C2E] hover:bg-[#E4EFE8] active:scale-95 transition-all cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="min-w-[28px] text-center text-sm font-bold tabular-nums text-[#133C2E]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name[lang]}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#133C2E] hover:bg-[#E4EFE8] active:scale-95 transition-all cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToCart(item)}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#133C2E] text-white text-sm font-semibold hover:bg-[#0D2B21] active:scale-[0.97] transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133C2E]"
                      >
                        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{t.add}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
