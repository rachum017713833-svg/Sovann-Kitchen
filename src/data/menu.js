/**
 * ============================================================================
 * RESTAURANT & MENU DATA FILE (Single source of truth)
 * ============================================================================
 * HOW TO EDIT:
 * 1. Update RESTAURANT details below (name, phone, Telegram username, hours).
 * 2. Edit, add, or remove items inside MENU_ITEMS.
 * 3. To mark an item unavailable, set `soldOut: true` (or `false` when back).
 * 4. Prices in KHR are calculated automatically from `priceUSD` using
 *    `RESTAURANT.exchangeRateKHR`, or you can set an explicit `priceKHR`.
 * 5. Changes here automatically update both the website AND the "Ask the menu"
 *    AI assistant.
 * ============================================================================
 */

export const RESTAURANT = {
  name: {
    en: 'Sovann Kitchen',
    km: 'សុវណ្ណ ឃីតឈិន',
  },
  foodType: {
    en: 'Modern Khmer Kitchen & Cafe',
    km: 'ម្ហូបខ្មែរទំនើប និងកាហ្វេ',
  },
  tagline: {
    en: 'Honest Khmer classics cooked fresh with Kampot pepper, wild herbs, and palm sugar.',
    km: 'ម្ហូបខ្មែរពិតប្រាកដ ចម្អិនថ្មីៗជារៀងរាល់ថ្ងៃ ជាមួយម្រេចកំពត គ្រឿងទេសធម្មជាតិ និងស្ករត្នោត។',
  },
  address: {
    en: 'No. 48, Street 240, Sangkat Chaktomuk, Khan Daun Penh, Phnom Penh',
    km: 'ផ្ទះលេខ ៤៨ ផ្លូវ ២៤០ សង្កាត់ចតុមុខ ខណ្ឌដូនពេញ រាជធានីភ្នំពេញ',
  },
  shortLocation: {
    en: 'Street 240, Phnom Penh',
    km: 'ផ្លូវ ២៤០ ភ្នំពេញ',
  },
  phone: '+855 12 845 290',
  phoneHref: 'tel:+85512845290',
  // Set your Telegram username (without @) OR phone number for t.me links
  telegramUsername: 'sovannkitchen_pp',
  hours: {
    en: 'Daily, 7:00 AM – 9:00 PM',
    km: 'រៀងរាល់ថ្ងៃ ៧:០០ ព្រឹក – ៩:០០ យប់',
  },
  deliveryFeeUSD: 1.5,
  freeDeliveryMinUSD: 15,
  exchangeRateKHR: 4100,
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Street+240+Phnom+Penh+Cambodia',
  heroImage: '/src/assets/images/hero_khmer_table_1796564119016.jpg',
  social: {
    telegram: 'https://t.me/sovannkitchen_pp',
    facebook: 'https://facebook.com/sovannkitchenpp',
    instagram: 'https://instagram.com/sovannkitchenpp',
  },
};

export const CATEGORIES = [
  { id: 'all', label: { en: 'All Menu', km: 'ទាំងអស់' } },
  { id: 'food', label: { en: 'Food', km: 'ម្ហូប' } },
  { id: 'drinks', label: { en: 'Drinks', km: 'ភេសជ្ជៈ' } },
  { id: 'desserts', label: { en: 'Desserts', km: 'បង្អែម' } },
];

export const MENU_ITEMS = [
  {
    id: 'fish-amok',
    category: 'food',
    name: {
      en: 'Steamed Fish Amok',
      km: 'អាម៉ុកត្រី',
    },
    description: {
      en: 'Fresh river fish gently steamed in banana leaf with house-pounded kroeung, coconut cream, noni leaves, and jasmine rice.',
      km: 'ត្រីទន្លេស្រស់ចំហុយក្នុងកន្ទោងស្លឹកចេក ជាមួយគ្រឿងបុកស្រស់ ខ្ទិះដូង ស្លឹកញ និងបាយសក្រអូប។',
    },
    priceUSD: 6.5,
    spiceLevel: 'mild', // 'none' | 'mild' | 'medium' | 'hot'
    tags: ['signature', 'gluten-free', 'seafood'],
    serves: '1 person (great to share)',
    soldOut: false,
    image: '/src/assets/images/dish_fish_amok_1796564116919.jpg',
    visualTheme: 'curry',
  },
  {
    id: 'beef-lok-lak',
    category: 'food',
    name: {
      en: 'Kampot Pepper Beef Lok Lak',
      km: 'ឡុកឡាក់សាច់គោម្រេចកំពត',
    },
    description: {
      en: 'Wok-seared marinated beef cubes over crisp butter lettuce, tomato, and red onion, served with jasmine rice and lime-pepper dip.',
      km: 'សាច់គោប្រឡាក់ឆាភ្លើងខ្លាំងដាក់លើបន្លែស្រស់ ប៉េងប៉ោះ ខ្ទឹមក្រហម អមដោយបាយស និងទឹកម្រេចក្រូចឆ្មារកំពត។',
    },
    priceUSD: 7.5,
    spiceLevel: 'mild',
    tags: ['bestseller', 'beef', 'savory'],
    serves: '1 person',
    soldOut: false,
    image: '/src/assets/images/dish_beef_lok_lak_1796564121101.jpg',
    visualTheme: 'pepper',
  },
  {
    id: 'num-banh-chok',
    category: 'food',
    name: {
      en: 'Num Banh Chok Khmer Noodles',
      km: 'នំបញ្ចុកសម្លខ្មែរ',
    },
    description: {
      en: 'Silky rice noodles topped with fragrant green lemongrass fish curry, crisp banana blossom, long beans, sprouts, and fresh mint.',
      km: 'នំបញ្ចុកសរសៃទន់ស្រោចទឹកសម្លប្រហើរស្លឹកគ្រៃឈ្ងុយ អមដោយត្រយូងចេក សណ្តែកកួរ សណ្តែកបណ្តុះ និងជីអង្កាមស្រស់។',
    },
    priceUSD: 4.5,
    spiceLevel: 'mild',
    tags: ['traditional', 'breakfast-favorite', 'noodles'],
    serves: '1 person',
    soldOut: false,
    image: '/src/assets/images/dish_num_banh_chok_1796564118669.jpg',
    visualTheme: 'herbs',
  },
  {
    id: 'spicy-lemongrass-chicken',
    category: 'food',
    name: {
      en: 'Spicy Lemongrass Chicken Stir-Fry',
      km: 'ឆាក្ដៅសាច់មាន់ស្លឹកគ្រៃ',
    },
    description: {
      en: 'Free-range chicken wok-fried with crushed lemongrass, bird’s-eye chili, holy basil, roasted peanuts, and steamed jasmine rice.',
      km: 'សាច់មាន់ស្រែឆាក្ដៅជាមួយគល់ស្លឹកគ្រៃហាន់ល្អិត ម្ទេសហិរ ម្រះព្រៅ សណ្តែកដីលីង និងបាយសក្ដៅៗ។',
    },
    priceUSD: 5.75,
    spiceLevel: 'hot',
    tags: ['spicy', 'chicken', 'contains-peanuts'],
    serves: '1 person',
    soldOut: false,
    image: '',
    visualTheme: 'chili',
  },
  {
    id: 'iced-milk-coffee',
    category: 'drinks',
    name: {
      en: 'Phnom Penh Iced Milk Coffee',
      km: 'កាហ្វេទឹកដោះគោទឹកកក',
    },
    description: {
      en: 'Slow-dripped dark Ratanakiri coffee poured over velvety sweetened condensed milk and crystal ice.',
      km: 'កាហ្វេរតនគិរីលីងងងឹតចម្រាញ់យឺតៗ លាយទឹកដោះគោខាប់ឈ្ងុយឆ្ងាញ់ និងទឹកកកត្រជាក់ចិត្ត។',
    },
    priceUSD: 2.5,
    spiceLevel: 'none',
    tags: ['iced', 'coffee', 'bestseller'],
    serves: '1 glass',
    soldOut: false,
    image: '/src/assets/images/drink_iced_coffee_1796564121603.jpg',
    visualTheme: 'coffee',
  },
  {
    id: 'lemongrass-pandan-cooler',
    category: 'drinks',
    name: {
      en: 'Chilled Lemongrass & Pandan Tea',
      km: 'តែស្លឹកគ្រៃស្លឹកតយត្រជាក់',
    },
    description: {
      en: 'House-brewed crushed lemongrass, pandan leaf, and fresh lime lightly sweetened with Kampong Speu palm sugar.',
      km: 'ទឹកស្លឹកគ្រៃ និងស្លឹកតយដាំស្រស់ បន្ថែមក្រូចឆ្មារ និងស្ករត្នោតកំពង់ស្ពឺផ្អែមល្មម។',
    },
    priceUSD: 2.0,
    spiceLevel: 'none',
    tags: ['iced', 'caffeine-free', 'vegan', 'refreshing'],
    serves: '1 glass',
    soldOut: false,
    image: '',
    visualTheme: 'pandan',
  },
  {
    id: 'mango-sticky-rice',
    category: 'desserts',
    name: {
      en: 'Ripe Mango & Coconut Sticky Rice',
      km: 'បាយដំណើបស្វាយទុំ',
    },
    description: {
      en: 'Warm pandan-infused sticky rice paired with sweet Keo Romeat mango, rich salted coconut cream, and toasted sesame.',
      km: 'បាយដំណើបចំហុយឈ្ងុយស្លឹកតយ ជាមួយស្វាយកែវរមៀតទុំផ្អែម ទឹកខ្ទិះដូងខាប់ និងល្ងលីងក្រអូប។',
    },
    priceUSD: 3.5,
    spiceLevel: 'none',
    tags: ['vegetarian', 'gluten-free', 'sweet'],
    serves: '1–2 people',
    soldOut: false,
    image: '/src/assets/images/dessert_mango_sticky_rice_1796564120412.jpg',
    visualTheme: 'mango',
  },
  {
    id: 'pumpkin-custard',
    category: 'desserts',
    name: {
      en: 'Steamed Palm-Sugar Pumpkin Custard',
      km: 'សង់ខ្យាល្ពៅ',
    },
    description: {
      en: 'Whole baby kabocha pumpkin filled with silky duck-egg, coconut milk, and organic palm sugar custard. Made in small daily batches.',
      km: 'ផ្លែល្ពៅតូចចំហុយពេញផ្លែ ដាក់សង់ខ្យាពងទា ខ្ទិះដូង និងស្ករត្នោតធម្មជាតិ ធ្វើថ្មីៗមានកំណត់ប្រចាំថ្ងៃ។',
    },
    priceUSD: 3.0,
    spiceLevel: 'none',
    tags: ['traditional', 'vegetarian', 'gluten-free'],
    serves: '1–2 people',
    soldOut: true,
    image: '',
    visualTheme: 'custard',
  },
];

/**
 * Helper to get an item's KHR price (uses explicit priceKHR if set,
 * otherwise multiplies priceUSD by RESTAURANT.exchangeRateKHR rounded to nearest 100 KHR).
 */
export function getPriceKHR(item) {
  if (typeof item.priceKHR === 'number') {
    return item.priceKHR;
  }
  return Math.round((item.priceUSD * RESTAURANT.exchangeRateKHR) / 100) * 100;
}
