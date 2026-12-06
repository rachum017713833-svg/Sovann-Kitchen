import type { Language, MenuItem, SpiceLevel } from '../data/menu';
import { RESTAURANT, getPriceKHR } from '../data/menu';

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

export interface CheckoutFormData {
  customerName: string;
  phone: string;
  orderType: 'delivery' | 'pickup';
  address: string;
  notes: string;
}

export function formatUSD(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatKHR(amount: number): string {
  return `${Math.round(amount).toLocaleString('en-US')} ៛`;
}

export function getSpiceLabel(level: SpiceLevel, lang: Language): string | null {
  if (level === 'none') return null;
  const labels: Record<Exclude<SpiceLevel, 'none'>, { en: string; km: string }> = {
    mild: { en: 'Mild spice', km: 'ហិរតិច' },
    medium: { en: 'Medium spice', km: 'ហិរមធ្យម' },
    hot: { en: 'Spicy', km: 'ហិរខ្លាំង' },
  };
  return labels[level][lang];
}

export function buildTelegramOrderMessage(
  entries: CartEntry[],
  form: CheckoutFormData,
  subtotalUSD: number,
  deliveryFeeUSD: number,
  totalUSD: number,
  lang: Language
): string {
  const totalKHR = Math.round((totalUSD * RESTAURANT.exchangeRateKHR) / 100) * 100;
  const isDelivery = form.orderType === 'delivery';

  if (lang === 'km') {
    const lines = entries.map((e) => {
      const lineUSD = e.item.priceUSD * e.quantity;
      const lineKHR = getPriceKHR(e.item) * e.quantity;
      return `• ${e.quantity}x ${e.item.name.km} (${e.item.name.en}) — ${formatUSD(lineUSD)} (${formatKHR(lineKHR)})`;
    });

    return [
      `ការកម្ម៉ង់ថ្មី — ${RESTAURANT.name.km} (${RESTAURANT.name.en})`,
      '———————————————',
      `ប្រភេទ៖ ${isDelivery ? 'ដឹកជញ្ជូន (Delivery)' : 'មកយកផ្ទាល់ (Pickup)'}`,
      `ឈ្មោះ៖ ${form.customerName.trim()}`,
      `ទូរស័ព្ទ៖ ${form.phone.trim()}`,
      ...(isDelivery ? [`អាសយដ្ឋាន៖ ${form.address.trim()}`] : []),
      ...(form.notes.trim() ? [`កំណត់ចំណាំ៖ ${form.notes.trim()}`] : []),
      '',
      'បញ្ជីមុខម្ហូប៖',
      ...lines,
      '',
      `តម្លៃម្ហូប៖ ${formatUSD(subtotalUSD)}`,
      ...(isDelivery
        ? [
            `ថ្លៃដឹកជញ្ជូន៖ ${deliveryFeeUSD === 0 ? 'ឥតគិតថ្លៃ' : formatUSD(deliveryFeeUSD)}`,
          ]
        : []),
      `សរុបត្រូវបង់៖ ${formatUSD(totalUSD)} (${formatKHR(totalKHR)})`,
    ].join('\n');
  }

  const lines = entries.map((e) => {
    const lineUSD = e.item.priceUSD * e.quantity;
    const lineKHR = getPriceKHR(e.item) * e.quantity;
    return `• ${e.quantity}x ${e.item.name.en} — ${formatUSD(lineUSD)} (${formatKHR(lineKHR)})`;
  });

  return [
    `New Order — ${RESTAURANT.name.en}`,
    '———————————————',
    `Order type: ${isDelivery ? 'Delivery' : 'Pickup'}`,
    `Name: ${form.customerName.trim()}`,
    `Phone: ${form.phone.trim()}`,
    ...(isDelivery ? [`Address: ${form.address.trim()}`] : []),
    ...(form.notes.trim() ? [`Notes: ${form.notes.trim()}`] : []),
    '',
    'Items:',
    ...lines,
    '',
    `Subtotal: ${formatUSD(subtotalUSD)}`,
    ...(isDelivery
      ? [`Delivery fee: ${deliveryFeeUSD === 0 ? 'Free' : formatUSD(deliveryFeeUSD)}`]
      : []),
    `Total: ${formatUSD(totalUSD)} (${formatKHR(totalKHR)})`,
  ].join('\n');
}

export function buildTelegramUrl(message: string): string {
  const handle = RESTAURANT.telegramUsername.replace(/^@/, '').trim();
  return `https://t.me/${encodeURIComponent(handle)}?text=${encodeURIComponent(message)}`;
}

export const UI_TEXT = {
  en: {
    navHome: 'Home',
    navMenu: 'Menu',
    navContact: 'Contact',
    bag: 'Bag',
    orderNow: 'Order Now',
    askMenu: 'Ask the menu',
    viewCart: 'View Order',
    menuHeading: 'Our Menu',
    menuSubtitle: 'Freshly prepared to order in Phnom Penh. Prices shown in USD and Cambodian Riel.',
    searchPlaceholder: 'Search dishes, ingredients, or drinks...',
    clearSearch: 'Clear search',
    noResultsTitle: 'No matching dishes found',
    noResultsBody: 'Try another search term or switch back to all categories.',
    resetFilters: 'Show All Menu',
    add: 'Add',
    soldOut: 'Sold out',
    available: 'Available',
    cartTitle: 'Your Order',
    checkoutTitle: 'Checkout Details',
    emptyCartTitle: 'Your order bag is empty',
    emptyCartBody: 'Add dishes, coffee, or desserts from the menu to start your order.',
    browseMenu: 'Browse Menu',
    subtotal: 'Subtotal',
    deliveryFee: 'Delivery fee',
    freeDelivery: 'Free',
    freeDeliveryHint: (remaining: string) => `Add ${remaining} more for free delivery`,
    freeDeliveryUnlocked: 'Free Phnom Penh delivery unlocked',
    total: 'Total',
    proceedCheckout: 'Continue to Checkout',
    backToCart: 'Back to Bag',
    clearCart: 'Clear all',
    remove: 'Remove',
    orderTypeLabel: 'How would you like to receive your order?',
    delivery: 'Delivery',
    pickup: 'Pickup',
    nameLabel: 'Your Name',
    namePlaceholder: 'e.g. Sokha Chan',
    phoneLabel: 'Phone / Telegram Number',
    phonePlaceholder: 'e.g. 012 345 678',
    addressLabel: 'Delivery Address (Phnom Penh)',
    addressPlaceholder: 'House/Building, Street, Sangkat, Khan...',
    pickupNote: 'Pickup at:',
    notesLabel: 'Notes (Optional)',
    notesPlaceholder: 'Less spicy, extra lime, no ice, gate code...',
    sendTelegram: 'Send Order on Telegram',
    copySummary: 'Copy Order Message',
    copied: 'Order message copied',
    telegramHint: 'Opens Telegram with your full order pre-filled so you can tap Send.',
    fillRequired: 'Please enter your name, phone number, and delivery address.',
    orderReadyTitle: 'Order Message Ready',
    orderReadyBody:
      'Telegram has been opened with your order details. If it did not open automatically, use the button below or copy the message.',
    openTelegramAgain: 'Open Telegram Again',
    startNewOrder: 'Start New Order',
    contactHeading: 'Visit & Contact',
    contactSubtitle: 'Dine in on Street 240, pick up fresh, or message us directly on Telegram.',
    addressHeading: 'Address',
    openInMaps: 'Open in Google Maps',
    hoursHeading: 'Opening Hours',
    phoneHeading: 'Phone & Telegram',
    callUs: 'Call Restaurant',
    messageTelegram: 'Message on Telegram',
    followHeading: 'Follow Us',
    footerRights: 'Fresh Khmer cooking in Phnom Penh.',
    aiTitle: 'Ask the Menu',
    aiSubtitle: 'Answers strictly from today’s menu and prices.',
    aiPlaceholder: 'Ask about spice, portions, ingredients...',
    aiSend: 'Send',
    aiThinking: 'Checking the menu...',
    aiWelcome:
      'Hello! Ask me anything about our dishes, spice levels, dietary options, or what to order for a group.',
    aiStarters: [
      'What is spicy?',
      'What do you recommend for 2 people?',
      'Which drinks or desserts are available?',
    ],
    itemsCount: (n: number) => (n === 1 ? '1 item' : `${n} items`),
  },
  km: {
    navHome: 'ទំព័រដើម',
    navMenu: 'ម៉ឺនុយ',
    navContact: 'ទំនាក់ទំនង',
    bag: 'កន្ត្រក',
    orderNow: 'កម្ម៉ង់ឥឡូវនេះ',
    askMenu: 'សួរអំពីម៉ឺនុយ',
    viewCart: 'មើលការកម្ម៉ង់',
    menuHeading: 'ម៉ឺនុយម្ហូប',
    menuSubtitle: 'ចម្អិនថ្មីៗតាមការកម្ម៉ង់នៅភ្នំពេញ។ តម្លៃបង្ហាញជាប្រាក់ដុល្លារ និងប្រាក់រៀល។',
    searchPlaceholder: 'ស្វែងរកមុខម្ហូប គ្រឿងផ្សំ ឬភេសជ្ជៈ...',
    clearSearch: 'លុបការស្វែងរក',
    noResultsTitle: 'រកមិនឃើញមុខម្ហូបទេ',
    noResultsBody: 'សូមសាកល្បងពាក្យស្វែងរកផ្សេង ឬត្រឡប់ទៅមើលម៉ឺនុយទាំងអស់។',
    resetFilters: 'បង្ហាញម៉ឺនុយទាំងអស់',
    add: 'បន្ថែម',
    soldOut: 'អស់ហើយ',
    available: 'មានលក់',
    cartTitle: 'ការកម្ម៉ង់របស់អ្នក',
    checkoutTitle: 'ព័ត៌មានបញ្ជាទិញ',
    emptyCartTitle: 'កន្ត្រកកម្ម៉ង់នៅទទេ',
    emptyCartBody: 'សូមជ្រើសរើសមុខម្ហូប ភេសជ្ជៈ ឬបង្អែមពីម៉ឺនុយ ដើម្បីចាប់ផ្ដើមកម្ម៉ង់។',
    browseMenu: 'មើលម៉ឺនុយ',
    subtotal: 'តម្លៃម្ហូបសរុប',
    deliveryFee: 'ថ្លៃដឹកជញ្ជូន',
    freeDelivery: 'ឥតគិតថ្លៃ',
    freeDeliveryHint: (remaining: string) => `បន្ថែម ${remaining} ទៀតដើម្បីទទួលបានការដឹកជញ្ជូនឥតគិតថ្លៃ`,
    freeDeliveryUnlocked: 'ទទួលបានការដឹកជញ្ជូនឥតគិតថ្លៃនៅភ្នំពេញ',
    total: 'សរុបត្រូវបង់',
    proceedCheckout: 'បន្តទៅបញ្ជាទិញ',
    backToCart: 'ត្រឡប់ទៅកន្ត្រក',
    clearCart: 'លុបទាំងអស់',
    remove: 'ដកចេញ',
    orderTypeLabel: 'តើអ្នកចង់ទទួលម្ហូបតាមវិធីណា?',
    delivery: 'ដឹកជញ្ជូន',
    pickup: 'មកយកផ្ទាល់',
    nameLabel: 'ឈ្មោះរបស់អ្នក',
    namePlaceholder: 'ឧ. ចាន់ សុខា',
    phoneLabel: 'លេខទូរស័ព្ទ / Telegram',
    phonePlaceholder: 'ឧ. 012 345 678',
    addressLabel: 'អាសយដ្ឋានដឹកជញ្ជូន (ភ្នំពេញ)',
    addressPlaceholder: 'ផ្ទះលេខ ផ្លូវ សង្កាត់ ខណ្ឌ...',
    pickupNote: 'មកយកនៅទីតាំង៖',
    notesLabel: 'កំណត់ចំណាំបន្ថែម (មិនបាច់ក៏បាន)',
    notesPlaceholder: 'ហិរតិច បន្ថែមក្រូចឆ្មារ មិនដាក់ទឹកកក...',
    sendTelegram: 'ផ្ញើការកម្ម៉ង់តាម Telegram',
    copySummary: 'ចម្លងសារកម្ម៉ង់',
    copied: 'បានចម្លងសារកម្ម៉ង់រួចរាល់',
    telegramHint: 'នឹងបើកកម្មវិធី Telegram ជាមួយសារកម្ម៉ង់ពេញលេញ ដើម្បីឲ្យអ្នកចុចផ្ញើភ្លាមៗ។',
    fillRequired: 'សូមបំពេញឈ្មោះ លេខទូរស័ព្ទ និងអាសយដ្ឋានដឹកជញ្ជូន។',
    orderReadyTitle: 'សារកម្ម៉ង់បានរៀបចំរួចរាល់',
    orderReadyBody:
      'កម្មវិធី Telegram បានបើកជាមួយព័ត៌មានកម្ម៉ង់របស់អ្នក។ ប្រសិនបើវាមិនបើកដោយស្វ័យប្រវត្តិ សូមចុចប៊ូតុងខាងក្រោម ឬចម្លងសារ។',
    openTelegramAgain: 'បើក Telegram ម្ដងទៀត',
    startNewOrder: 'ចាប់ផ្ដើមកម្ម៉ង់ថ្មី',
    contactHeading: 'ទីតាំង និងទំនាក់ទំនង',
    contactSubtitle: 'អញ្ជើញពិសានៅហាងផ្លូវ ២៤០ មកយកផ្ទាល់ ឬផ្ញើសារកម្ម៉ង់តាម Telegram។',
    addressHeading: 'អាសយដ្ឋាន',
    openInMaps: 'បើកក្នុង Google Maps',
    hoursHeading: 'ម៉ោងបើកដំណើរការ',
    phoneHeading: 'ទូរស័ព្ទ និង Telegram',
    callUs: 'ហៅទូរស័ព្ទទៅហាង',
    messageTelegram: 'ផ្ញើសារតាម Telegram',
    followHeading: 'តាមដានពួកយើង',
    footerRights: 'ម្ហូបខ្មែរស្រស់ៗនៅរាជធានីភ្នំពេញ។',
    aiTitle: 'សួរអំពីម៉ឺនុយ',
    aiSubtitle: 'ឆ្លើយតបផ្អែកតាមម៉ឺនុយ និងតម្លៃជាក់ស្ដែងថ្ងៃនេះប៉ុណ្ណោះ។',
    aiPlaceholder: 'សួរអំពីម្ហូបហិរ ម្ហូបណែនាំ ឬគ្រឿងផ្សំ...',
    aiSend: 'ផ្ញើ',
    aiThinking: 'កំពុងពិនិត្យម៉ឺនុយ...',
    aiWelcome:
      'សួស្ដី! អ្នកអាចសួរអំពីមុខម្ហូប កម្រិតហិរ គ្រឿងផ្សំ ឬឲ្យជួយណែនាំឈុតម្ហូបសម្រាប់ ២ នាក់ ឬក្រុមគ្រួសារ។',
    aiStarters: [
      'តើមានម្ហូបណាខ្លះហិរ?',
      'តើគួរកម្ម៉ង់អ្វីខ្លះសម្រាប់ ២ នាក់?',
      'តើភេសជ្ជៈ និងបង្អែមណាខ្លះនៅមានលក់?',
    ],
    itemsCount: (n: number) => `${n} មុខ`,
  },
} as const;
