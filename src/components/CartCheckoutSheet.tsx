import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  Copy,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { RESTAURANT, getPriceKHR } from '../data/menu';
import type { Language } from '../data/menu';
import {
  UI_TEXT,
  buildTelegramOrderMessage,
  buildTelegramUrl,
  formatKHR,
  formatUSD,
} from '../i18n/translations';
import type { CartEntry, CheckoutFormData } from '../i18n/translations';

interface CartCheckoutSheetProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  entries: CartEntry[];
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
}

type SheetStep = 'cart' | 'checkout' | 'sent';

const INITIAL_FORM: CheckoutFormData = {
  customerName: '',
  phone: '',
  orderType: 'delivery',
  address: '',
  notes: '',
};

export function CartCheckoutSheet({
  isOpen,
  onClose,
  lang,
  entries,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartCheckoutSheetProps) {
  const t = UI_TEXT[lang];
  const [step, setStep] = useState<SheetStep>('cart');
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [copied, setCopied] = useState(false);
  const [lastOrderMessage, setLastOrderMessage] = useState('');
  const [lastTelegramUrl, setLastTelegramUrl] = useState('');

  // Reset step to cart if cart becomes empty while on checkout
  useEffect(() => {
    if (entries.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [entries.length, step]);

  // Escape key closes sheet
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock background scroll while sheet is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const subtotalUSD = entries.reduce((sum, e) => sum + e.item.priceUSD * e.quantity, 0);
  const subtotalKHR = entries.reduce((sum, e) => sum + getPriceKHR(e.item) * e.quantity, 0);

  const isDelivery = form.orderType === 'delivery';
  const qualifiesFreeDelivery = subtotalUSD >= RESTAURANT.freeDeliveryMinUSD;
  const deliveryFeeUSD = isDelivery
    ? qualifiesFreeDelivery
      ? 0
      : RESTAURANT.deliveryFeeUSD
    : 0;
  const totalUSD = subtotalUSD + deliveryFeeUSD;
  const totalKHR = Math.round((totalUSD * RESTAURANT.exchangeRateKHR) / 100) * 100;
  const remainingForFreeDelivery = Math.max(0, RESTAURANT.freeDeliveryMinUSD - subtotalUSD);

  const isFormValid =
    entries.length > 0 &&
    form.customerName.trim().length > 0 &&
    form.phone.trim().length > 0 &&
    (!isDelivery || form.address.trim().length > 0);

  const liveMessage = buildTelegramOrderMessage(
    entries,
    form,
    subtotalUSD,
    deliveryFeeUSD,
    totalUSD,
    lang
  );
  const liveTelegramUrl = buildTelegramUrl(liveMessage);

  const handleCopy = async (textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSendClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isFormValid) {
      e.preventDefault();
      setFormError(t.fillRequired);
      return;
    }
    setFormError('');
    setLastOrderMessage(liveMessage);
    setLastTelegramUrl(liveTelegramUrl);
    setStep('sent');
  };

  const handleStartNewOrder = () => {
    onClearCart();
    setForm(INITIAL_FORM);
    setFormError('');
    setStep('cart');
    onClose();
  };

  const headerTitle =
    step === 'cart'
      ? t.cartTitle
      : step === 'checkout'
        ? t.checkoutTitle
        : t.orderReadyTitle;

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={headerTitle}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#181A18]/50 backdrop-blur-xs"
          />

          {/* Slide-up bottom sheet (mobile) / slide-over drawer (desktop) */}
          <motion.div
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:max-w-lg max-h-[90dvh] sm:max-h-none sm:h-full bg-white rounded-t-3xl sm:rounded-none sm:rounded-l-3xl flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Mobile grab handle */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center">
              <div className="w-10 h-1.5 rounded-full bg-[#D5DBD6]" />
            </div>

            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#E4E7E4] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormError('');
                      setStep('cart');
                    }}
                    aria-label={t.backToCart}
                    className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#181A18] hover:bg-[#F4F5F3] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                <h2 className="font-display text-xl font-semibold text-[#181A18] truncate">
                  {headerTitle}
                </h2>
              </div>

              <div className="flex items-center gap-1">
                {step === 'cart' && entries.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="min-h-[44px] px-3 text-xs font-semibold text-[#6B726D] hover:text-[#A63A24] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.clearCart}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                  className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#5C635E] hover:text-[#181A18] hover:bg-[#F4F5F3] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
              {/* STEP 1: CART */}
              {step === 'cart' && (
                <>
                  {entries.length === 0 ? (
                    <div className="py-12 text-center flex flex-col items-center">
                      <div className="w-14 h-14 rounded-2xl bg-[#F4F5F3] flex items-center justify-center text-[#5C635E]">
                        <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <p className="mt-4 font-display text-lg font-semibold text-[#181A18]">
                        {t.emptyCartTitle}
                      </p>
                      <p className="mt-1.5 text-sm text-[#5C635E] max-w-xs">
                        {t.emptyCartBody}
                      </p>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-6 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#133C2E] text-white text-sm font-semibold hover:bg-[#0D2B21] transition-colors cursor-pointer"
                      >
                        {t.browseMenu}
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#EFF1EF]">
                      {entries.map(({ item, quantity }) => {
                        const lineUSD = item.priceUSD * quantity;
                        const lineKHR = getPriceKHR(item) * quantity;

                        return (
                          <div key={item.id} className="py-4 first:pt-0 flex items-start gap-3.5">
                            <div className="flex-1 min-w-0">
                              <div className="text-sm sm:text-base font-semibold text-[#181A18] leading-snug">
                                {item.name[lang]}
                              </div>
                              <div className="mt-1 text-xs tabular-nums text-[#5C635E]">
                                {formatUSD(item.priceUSD)} · {formatKHR(getPriceKHR(item))}
                              </div>

                              {/* Touch-friendly stepper + remove */}
                              <div className="mt-3 flex items-center gap-3">
                                <div className="inline-flex items-center rounded-xl border border-[#DCE1DC] bg-[#FAFAFA] overflow-hidden">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQuantity(item.id, -1)}
                                    aria-label={`Decrease quantity of ${item.name[lang]}`}
                                    className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#181A18] hover:bg-[#EEF0EE] transition-colors cursor-pointer"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <span className="min-w-[28px] text-center text-sm font-bold tabular-nums text-[#181A18]">
                                    {quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQuantity(item.id, 1)}
                                    aria-label={`Increase quantity of ${item.name[lang]}`}
                                    className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#181A18] hover:bg-[#EEF0EE] transition-colors cursor-pointer"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(item.id)}
                                  aria-label={`${t.remove} ${item.name[lang]}`}
                                  className="min-h-[44px] px-2.5 rounded-xl text-xs font-medium text-[#6B726D] hover:text-[#A63A24] hover:bg-[#FDF2F0] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                  <span>{t.remove}</span>
                                </button>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <div className="text-sm sm:text-base font-bold tabular-nums text-[#181A18]">
                                {formatUSD(lineUSD)}
                              </div>
                              <div className="text-xs tabular-nums text-[#5C635E] mt-0.5">
                                {formatKHR(lineKHR)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {/* STEP 2: CHECKOUT FORM */}
              {step === 'checkout' && (
                <form
                  onSubmit={(e) => e.preventDefault()}
                  className="space-y-5"
                  noValidate
                >
                  {/* Order Type Segmented Toggle */}
                  <div>
                    <label className="block text-sm font-semibold text-[#181A18]">
                      {t.orderTypeLabel}
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#EEF0EE]">
                      <button
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, orderType: 'delivery' }));
                          setFormError('');
                        }}
                        className={`min-h-[44px] rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                          isDelivery
                            ? 'bg-white text-[#133C2E] shadow-xs'
                            : 'text-[#5C635E] hover:text-[#181A18]'
                        }`}
                      >
                        {t.delivery}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, orderType: 'pickup' }));
                          setFormError('');
                        }}
                        className={`min-h-[44px] rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                          !isDelivery
                            ? 'bg-white text-[#133C2E] shadow-xs'
                            : 'text-[#5C635E] hover:text-[#181A18]'
                        }`}
                      >
                        {t.pickup}
                      </button>
                    </div>
                  </div>

                  {/* Name */}
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-sm font-semibold text-[#181A18]"
                    >
                      {t.nameLabel} <span className="text-[#A63A24]">*</span>
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.customerName}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, customerName: e.target.value }));
                        setFormError('');
                      }}
                      placeholder={t.namePlaceholder}
                      className="mt-1.5 w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#DCE1DC] bg-white text-sm text-[#181A18] placeholder:text-[#78807A] focus:outline-none focus:border-[#133C2E] focus:ring-2 focus:ring-[#133C2E]/15"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-sm font-semibold text-[#181A18]"
                    >
                      {t.phoneLabel} <span className="text-[#A63A24]">*</span>
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, phone: e.target.value }));
                        setFormError('');
                      }}
                      placeholder={t.phonePlaceholder}
                      className="mt-1.5 w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-[#DCE1DC] bg-white text-sm text-[#181A18] placeholder:text-[#78807A] focus:outline-none focus:border-[#133C2E] focus:ring-2 focus:ring-[#133C2E]/15"
                    />
                  </div>

                  {/* Address (Delivery) or Pickup Location Note */}
                  {isDelivery ? (
                    <div>
                      <label
                        htmlFor="checkout-address"
                        className="block text-sm font-semibold text-[#181A18]"
                      >
                        {t.addressLabel} <span className="text-[#A63A24]">*</span>
                      </label>
                      <textarea
                        id="checkout-address"
                        rows={2}
                        required
                        value={form.address}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, address: e.target.value }));
                          setFormError('');
                        }}
                        placeholder={t.addressPlaceholder}
                        className="mt-1.5 w-full px-4 py-3 rounded-xl border border-[#DCE1DC] bg-white text-sm text-[#181A18] placeholder:text-[#78807A] focus:outline-none focus:border-[#133C2E] focus:ring-2 focus:ring-[#133C2E]/15 resize-none"
                      />
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#F4F5F3] p-4 text-sm text-[#181A18]">
                      <div className="font-semibold text-[#133C2E]">{t.pickupNote}</div>
                      <p className="mt-1 text-[#5C635E]">{RESTAURANT.address[lang]}</p>
                    </div>
                  )}

                  {/* Notes */}
                  <div>
                    <label
                      htmlFor="checkout-notes"
                      className="block text-sm font-semibold text-[#181A18]"
                    >
                      {t.notesLabel}
                    </label>
                    <textarea
                      id="checkout-notes"
                      rows={2}
                      value={form.notes}
                      onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder={t.notesPlaceholder}
                      className="mt-1.5 w-full px-4 py-3 rounded-xl border border-[#DCE1DC] bg-white text-sm text-[#181A18] placeholder:text-[#78807A] focus:outline-none focus:border-[#133C2E] focus:ring-2 focus:ring-[#133C2E]/15 resize-none"
                    />
                  </div>

                  {/* Compact Order Summary */}
                  <div className="rounded-2xl bg-[#FAFAFA] border border-[#E4E7E4] p-4 space-y-2 text-sm">
                    {entries.map(({ item, quantity }) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 text-[#5C635E]">
                        <span className="truncate">
                          <span className="font-semibold text-[#181A18] tabular-nums">
                            {quantity}×
                          </span>{' '}
                          {item.name[lang]}
                        </span>
                        <span className="tabular-nums font-medium text-[#181A18] shrink-0">
                          {formatUSD(item.priceUSD * quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2.5 mt-2 border-t border-[#E4E7E4] flex items-center justify-between text-[#5C635E]">
                      <span>{t.subtotal}</span>
                      <span className="tabular-nums font-medium text-[#181A18]">
                        {formatUSD(subtotalUSD)}
                      </span>
                    </div>
                    {isDelivery && (
                      <div className="flex items-center justify-between text-[#5C635E]">
                        <span>{t.deliveryFee}</span>
                        <span className="tabular-nums font-medium text-[#181A18]">
                          {deliveryFeeUSD === 0 ? t.freeDelivery : formatUSD(deliveryFeeUSD)}
                        </span>
                      </div>
                    )}
                    <div className="pt-2 border-t border-[#E4E7E4] flex items-baseline justify-between font-bold text-[#181A18]">
                      <span>{t.total}</span>
                      <div className="text-right tabular-nums">
                        <div className="text-base">{formatUSD(totalUSD)}</div>
                        <div className="text-xs font-medium text-[#5C635E]">
                          {formatKHR(totalKHR)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="rounded-xl bg-[#FDF2F0] border border-[#F2CFC9] px-4 py-3 text-sm font-medium text-[#A63A24]"
                    >
                      {formError}
                    </p>
                  )}
                </form>
              )}

              {/* STEP 3: SENT CONFIRMATION */}
              {step === 'sent' && (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-[#F4F8F5] border border-[#D4E6DA] p-5">
                    <div className="flex items-center gap-2.5 text-[#133C2E] font-semibold">
                      <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>{t.orderReadyTitle}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#3E5548]">{t.orderReadyBody}</p>
                  </div>

                  <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed rounded-2xl bg-[#FAFAFA] border border-[#E4E7E4] p-4 text-[#181A18] overflow-x-auto">
                    {lastOrderMessage}
                  </pre>

                  <div className="flex flex-col gap-2.5">
                    <a
                      href={lastTelegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[48px] w-full px-5 py-3 rounded-xl bg-[#133C2E] text-white text-sm font-semibold hover:bg-[#0D2B21] transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{t.openTelegramAgain}</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopy(lastOrderMessage)}
                      className="min-h-[46px] w-full px-5 py-2.5 rounded-xl bg-white border border-[#DCE1DC] text-[#181A18] text-sm font-semibold hover:bg-[#F4F5F3] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-[#133C2E]" aria-hidden="true" />
                          <span>{t.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-[#5C635E]" aria-hidden="true" />
                          <span>{t.copySummary}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleStartNewOrder}
                      className="min-h-[44px] w-full px-5 py-2 text-sm font-semibold text-[#5C635E] hover:text-[#181A18] transition-colors cursor-pointer"
                    >
                      {t.startNewOrder}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Bottom Footer (Cart & Checkout steps) */}
            {step === 'cart' && entries.length > 0 && (
              <div className="px-5 sm:px-6 py-4 border-t border-[#E4E7E4] bg-[#FAFAFA] space-y-3">
                <p className="text-xs text-[#5C635E]">
                  {remainingForFreeDelivery > 0
                    ? t.freeDeliveryHint(formatUSD(remainingForFreeDelivery))
                    : t.freeDeliveryUnlocked}
                </p>

                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold text-[#5C635E]">{t.subtotal}</span>
                  <div className="text-right tabular-nums">
                    <div className="text-lg font-bold text-[#181A18]">{formatUSD(subtotalUSD)}</div>
                    <div className="text-xs font-medium text-[#5C635E]">
                      {formatKHR(subtotalKHR)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#133C2E] text-white text-sm sm:text-base font-semibold hover:bg-[#0D2B21] active:scale-[0.98] transition-all cursor-pointer"
                >
                  {t.proceedCheckout}
                </button>
              </div>
            )}

            {step === 'checkout' && entries.length > 0 && (
              <div className="px-5 sm:px-6 py-4 border-t border-[#E4E7E4] bg-[#FAFAFA] space-y-2.5">
                <a
                  href={isFormValid ? liveTelegramUrl : '#checkout-name'}
                  target={isFormValid ? '_blank' : undefined}
                  rel={isFormValid ? 'noopener noreferrer' : undefined}
                  onClick={handleSendClick}
                  className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#133C2E] text-white text-sm sm:text-base font-semibold hover:bg-[#0D2B21] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.sendTelegram}</span>
                </a>

                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-[#5C635E] leading-snug">{t.telegramHint}</p>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isFormValid) {
                        setFormError(t.fillRequired);
                        return;
                      }
                      setFormError('');
                      handleCopy(liveMessage);
                    }}
                    className="min-h-[40px] px-3 rounded-lg text-xs font-semibold text-[#133C2E] hover:bg-[#EEF0EE] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.copySummary}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
