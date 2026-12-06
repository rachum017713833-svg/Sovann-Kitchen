import { useState } from 'react';
import { ArrowDownRight, MessageCircle } from 'lucide-react';
import { RESTAURANT } from '../data/menu';
import type { Language } from '../data/menu';
import { UI_TEXT } from '../i18n/translations';

interface HeroSectionProps {
  lang: Language;
  onOpenAiChat: () => void;
}

export function HeroSection({ lang, onOpenAiChat }: HeroSectionProps) {
  const t = UI_TEXT[lang];
  const [heroFailed, setHeroFailed] = useState(false);

  return (
    <section id="home" className="border-b border-[#E4E7E4] bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left editorial content column */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#5C635E]">
              <span>{RESTAURANT.foodType[lang]}</span>
              <span aria-hidden="true">·</span>
              <span>{RESTAURANT.shortLocation[lang]}</span>
            </div>

            <h1 className="mt-3 font-display text-[2.25rem] sm:text-[2.85rem] lg:text-[3.25rem] font-semibold tracking-tight leading-[1.12] text-[#181A18] [text-wrap:balance]">
              {RESTAURANT.name[lang]}
            </h1>

            <p className="mt-4 text-base sm:text-[17px] leading-relaxed text-[#5C635E] max-w-xl">
              {RESTAURANT.tagline[lang]}
            </p>

            {/* Primary & secondary actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#menu"
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#133C2E] text-white text-sm sm:text-base font-semibold hover:bg-[#0D2B21] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133C2E]"
              >
                <span>{t.orderNow}</span>
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenAiChat}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-[#D7DDD8] bg-white text-[#133C2E] text-sm sm:text-base font-semibold hover:bg-[#F4F5F3] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#133C2E]"
              >
                <MessageCircle className="w-4 h-4 shrink-0 text-[#C98A1C]" aria-hidden="true" />
                <span>{t.askMenu}</span>
              </button>
            </div>

            {/* Clean unboxed hours & delivery metadata */}
            <div className="mt-8 pt-6 border-t border-[#E4E7E4] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#5C635E]">
              <span className="font-medium text-[#181A18]">{RESTAURANT.hours[lang]}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{RESTAURANT.phone}</span>
            </div>
          </div>

          {/* Right focal 16:9 culinary image */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[380px] w-full overflow-hidden rounded-2xl bg-[#F4F5F3]">
              {!heroFailed && RESTAURANT.heroImage ? (
                <img
                  src={RESTAURANT.heroImage}
                  alt={
                    lang === 'km'
                      ? `ម្ហូបខ្មែរស្រស់ៗនៅ ${RESTAURANT.name.km}`
                      : `Fresh Khmer table spread at ${RESTAURANT.name.en} in Phnom Penh`
                  }
                  referrerPolicy="no-referrer"
                  onError={() => setHeroFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#133C2E] to-[#1D523F] flex items-center justify-center p-8 text-white">
                  <span className="font-display text-2xl font-semibold">{RESTAURANT.name[lang]}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
