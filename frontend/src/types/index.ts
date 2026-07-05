export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
}

export type EcoScore = 'safe' | 'moderate' | 'unsafe';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  ecoScore: EcoScore;
  ecoScoreValue: number; // 0-100
  // average user rating out of 5 (used for displaying stars)
  rating: number;
  // optional count of reviews backing the rating
  ratingCount?: number;
  description: string;
  ingredients: string[];
  harmfulIngredients: string[];
  concerns?: string[];
  certifications: string[];
  image_url?: string;
  imageUrl?: string;
  // price in Indian rupees (₹)
  price: number;
  alternatives?: string[]; // IDs of alternative products
}

export interface DashboardStats {
  totalProducts: number;
  ecoFriendlyProducts: number;
  moderateProducts: number;
  unsafeProducts: number;
}

export interface PriceOffer {
  site: string;
  title: string;
  price: number;
  rating?: number;
  url: string;
  image?: string;
}
