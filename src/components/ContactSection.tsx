import { Clock, ExternalLink, MapPin, Phone, Send } from 'lucide-react';
import { RESTAURANT } from '../data/menu';
import type { Language } from '../data/menu';
import { UI_TEXT } from '../i18n/translations';

interface ContactSectionProps {
  lang: Language;
}

export function ContactSection({ lang }: ContactSectionProps) {
  const t = UI_TEXT[lang];

  return (
    <section id="contact" className="border-t border-[#E4E7E4] bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#181A18] [text-wrap:balance]">
            {t.contactHeading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#5C635E]">{t.contactSubtitle}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Address & Map Link */}
          <div className="rounded-2xl border border-[#E4E7E4] bg-[#FAFAFA] p-6 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#133C2E]">
                <MapPin className="w-4 h-4 text-[#C98A1C]" aria-hidden="true" />
                <span>{t.addressHeading}</span>
              </div>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#181A18]">
                {RESTAURANT.address[lang]}
              </p>
            </div>
            <a
              href={RESTAURANT.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#DCE1DC] text-[#133C2E] text-sm font-semibold hover:bg-[#F4F5F3] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>{t.openInMaps}</span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Opening Hours */}
          <div className="rounded-2xl border border-[#E4E7E4] bg-[#FAFAFA] p-6 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#133C2E]">
                <Clock className="w-4 h-4 text-[#C98A1C]" aria-hidden="true" />
                <span>{t.hoursHeading}</span>
              </div>
              <p className="mt-3 text-base font-semibold text-[#181A18]">
                {RESTAURANT.hours[lang]}
              </p>
              <p className="mt-2 text-sm text-[#5C635E]">
                {lang === 'km'
                  ? `ដឹកជញ្ជូនភ្នំពេញ $${RESTAURANT.deliveryFeeUSD.toFixed(2)} · ឥតគិតថ្លៃសម្រាប់ការកម្ម៉ង់ចាប់ពី $${RESTAURANT.freeDeliveryMinUSD.toFixed(2)}`
                  : `Phnom Penh delivery $${RESTAURANT.deliveryFeeUSD.toFixed(2)} · Free on orders $${RESTAURANT.freeDeliveryMinUSD.toFixed(2)}+`}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E4E7E4] flex flex-wrap items-center gap-4 text-sm font-medium text-[#133C2E]">
              <a
                href={RESTAURANT.social.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline underline-offset-4 whitespace-nowrap"
              >
                Telegram
              </a>
              <span className="text-[#C5CBC6]" aria-hidden="true">
                ·
              </span>
              <a
                href={RESTAURANT.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline underline-offset-4 whitespace-nowrap"
              >
                Facebook
              </a>
              <span className="text-[#C5CBC6]" aria-hidden="true">
                ·
              </span>
              <a
                href={RESTAURANT.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline underline-offset-4 whitespace-nowrap"
              >
                Instagram
              </a>
            </div>
          </div>

          {/* Phone & Telegram */}
          <div className="rounded-2xl border border-[#E4E7E4] bg-[#FAFAFA] p-6 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#133C2E]">
                <Phone className="w-4 h-4 text-[#C98A1C]" aria-hidden="true" />
                <span>{t.phoneHeading}</span>
              </div>
              <p className="mt-3 text-lg font-semibold tabular-nums text-[#181A18]">
                {RESTAURANT.phone}
              </p>
              <p className="mt-1 text-sm text-[#5C635E]">@{RESTAURANT.telegramUsername}</p>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row md:flex-col gap-2.5">
              <a
                href={RESTAURANT.social.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#133C2E] text-white text-sm font-semibold hover:bg-[#0D2B21] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.messageTelegram}</span>
              </a>
              <a
                href={RESTAURANT.phoneHref}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#DCE1DC] text-[#181A18] text-sm font-semibold hover:bg-[#F4F5F3] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0 text-[#5C635E]" aria-hidden="true" />
                <span>{t.callUs}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Quiet minimal footer */}
      <footer className="border-t border-[#E4E7E4] bg-[#FAFAFA]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5C635E]">
          <span>
            © {new Date().getFullYear()} {RESTAURANT.name[lang]}
          </span>
          <span>{t.footerRights}</span>
        </div>
      </footer>
    </section>
  );
}
