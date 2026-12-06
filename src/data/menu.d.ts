export type Language = 'en' | 'km';

export type MenuCategoryId = 'all' | 'food' | 'drinks' | 'desserts';
export type ItemCategory = 'food' | 'drinks' | 'desserts';
export type SpiceLevel = 'none' | 'mild' | 'medium' | 'hot';
export type VisualTheme =
  | 'curry'
  | 'pepper'
  | 'herbs'
  | 'chili'
  | 'coffee'
  | 'pandan'
  | 'mango'
  | 'custard';

export interface BilingualText {
  en: string;
  km: string;
}

export interface RestaurantConfig {
  name: BilingualText;
  foodType: BilingualText;
  tagline: BilingualText;
  address: BilingualText;
  shortLocation: BilingualText;
  phone: string;
  phoneHref: string;
  telegramUsername: string;
  hours: BilingualText;
  deliveryFeeUSD: number;
  freeDeliveryMinUSD: number;
  exchangeRateKHR: number;
  mapUrl: string;
  heroImage: string;
  social: {
    telegram: string;
    facebook: string;
    instagram: string;
  };
}

export interface CategoryTab {
  id: MenuCategoryId;
  label: BilingualText;
}

export interface MenuItem {
  id: string;
  category: ItemCategory;
  name: BilingualText;
  description: BilingualText;
  priceUSD: number;
  priceKHR?: number;
  spiceLevel: SpiceLevel;
  tags: string[];
  serves: string;
  soldOut: boolean;
  image: string;
  visualTheme: VisualTheme;
}

export declare const RESTAURANT: RestaurantConfig;
export declare const CATEGORIES: CategoryTab[];
export declare const MENU_ITEMS: MenuItem[];
export declare function getPriceKHR(item: MenuItem): number;
