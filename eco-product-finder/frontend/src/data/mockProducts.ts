import { Product, DashboardStats } from '@/types';

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Pure Aloe Vera Gel',
    brand: 'NaturGlow',
    category: 'Skincare',
    ecoScore: 'safe',
    ecoScoreValue: 92,
    rating: 4.6,
    ratingCount: 184,
    description: 'Organic aloe vera gel with 99% pure extract. Cruelty-free and vegan certified.',
    ingredients: ['Aloe Barbadensis Leaf Juice', 'Vitamin E', 'Citric Acid'],
    harmfulIngredients: [],
    certifications: ['USDA Organic', 'Leaping Bunny', 'Vegan Society'],
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400',
    price: 299,
    alternatives: [],
  },
  {
    id: '2',
    name: 'Bamboo Charcoal Face Wash',
    brand: 'EcoBeauty',
    category: 'Skincare',
    ecoScore: 'safe',
    ecoScoreValue: 88,
    rating: 4.3,
    ratingCount: 132,
    description: 'Deep cleansing face wash with activated bamboo charcoal. Removes toxins naturally.',
    ingredients: ['Bamboo Charcoal', 'Green Tea Extract', 'Glycerin'],
    harmfulIngredients: [],
    certifications: ['EcoCert', 'Cruelty-Free'],
    imageUrl: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400',
    price: 449,
    alternatives: [],
  },
  {
    id: '3',
    name: 'Glow Serum Pro',
    brand: 'LuxCosmetics',
    category: 'Skincare',
    ecoScore: 'moderate',
    ecoScoreValue: 58,
    rating: 3.8,
    ratingCount: 96,
    description: 'Brightening serum with vitamin C. Contains some synthetic ingredients.',
    ingredients: ['Vitamin C', 'Hyaluronic Acid', 'Phenoxyethanol', 'Fragrance'],
    harmfulIngredients: ['Phenoxyethanol', 'Fragrance'],
    certifications: [],
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400',
    price: 899,
    alternatives: ['1', '2'],
  },
  {
    id: '4',
    name: 'Ultra Shine Lipstick',
    brand: 'GlamStyle',
    category: 'Makeup',
    ecoScore: 'unsafe',
    ecoScoreValue: 28,
    rating: 2.9,
    ratingCount: 54,
    description: 'High-shine lipstick with long-lasting formula. Contains potentially harmful chemicals.',
    ingredients: ['Mineral Oil', 'Parabens', 'Lead', 'Synthetic Dyes'],
    harmfulIngredients: ['Parabens', 'Lead', 'Synthetic Dyes'],
    certifications: [],
    imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400',
    price: 599,
    alternatives: ['5'],
  },
  {
    id: '5',
    name: 'Berry Bliss Lip Tint',
    brand: 'NaturGlow',
    category: 'Makeup',
    ecoScore: 'safe',
    ecoScoreValue: 95,
    rating: 4.8,
    ratingCount: 210,
    description: 'Natural lip tint made with organic berry extracts. Safe for sensitive lips.',
    ingredients: ['Organic Berry Extract', 'Shea Butter', 'Vitamin E'],
    harmfulIngredients: [],
    certifications: ['USDA Organic', 'EWG Verified'],
    imageUrl: 'https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?w=400',
    price: 399,
    alternatives: [],
  },
  {
    id: '6',
    name: 'Coconut Hair Oil',
    brand: 'TropicCare',
    category: 'Haircare',
    ecoScore: 'safe',
    ecoScoreValue: 90,
    rating: 4.4,
    ratingCount: 165,
    description: 'Cold-pressed virgin coconut oil for deep hair nourishment.',
    ingredients: ['Virgin Coconut Oil', 'Vitamin E'],
    harmfulIngredients: [],
    certifications: ['Organic', 'Fair Trade'],
    imageUrl: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=400',
    price: 249,
    alternatives: [],
  },
  {
    id: '7',
    name: 'Chemical Straightening Cream',
    brand: 'HairFix',
    category: 'Haircare',
    ecoScore: 'unsafe',
    ecoScoreValue: 15,
    rating: 1.8,
    ratingCount: 37,
    description: 'Permanent hair straightening formula. Contains formaldehyde-releasing agents.',
    ingredients: ['Formaldehyde', 'Sodium Hydroxide', 'Ammonium Thioglycolate'],
    harmfulIngredients: ['Formaldehyde', 'Sodium Hydroxide'],
    certifications: [],
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400',
    price: 1299,
    alternatives: ['6'],
  },
  {
    id: '8',
    name: 'Tea Tree Face Mist',
    brand: 'HerbEssence',
    category: 'Skincare',
    ecoScore: 'safe',
    ecoScoreValue: 94,
    rating: 4.7,
    ratingCount: 142,
    description: 'Refreshing face mist with tea tree oil. Antibacterial and soothing.',
    ingredients: ['Tea Tree Oil', 'Aloe Vera', 'Rose Water'],
    harmfulIngredients: [],
    certifications: ['Vegan', 'Cruelty-Free', 'Recyclable Packaging'],
    imageUrl: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=400',
    price: 349,
    alternatives: [],
  },
];

export const getDashboardStats = (): DashboardStats => {
  const total = mockProducts.length;
  const safe = mockProducts.filter(p => p.ecoScore === 'safe').length;
  const moderate = mockProducts.filter(p => p.ecoScore === 'moderate').length;
  const unsafe = mockProducts.filter(p => p.ecoScore === 'unsafe').length;

  return {
    totalProducts: total,
    ecoFriendlyProducts: safe,
    moderateProducts: moderate,
    unsafeProducts: unsafe,
  };
};

export const getProductById = (id: string): Product | undefined => {
  return mockProducts.find(p => p.id === id);
};

export const getAlternatives = (product: Product): Product[] => {
  if (product.ecoScore === 'safe') return [];
  return mockProducts.filter(
    p => p.ecoScore === 'safe' && p.category === product.category && p.id !== product.id
  );
};

export const searchProducts = (query: string): Product[] => {
  const lowerQuery = query.toLowerCase();
  return mockProducts.filter(
    p =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.brand.toLowerCase().includes(lowerQuery) ||
      p.category.toLowerCase().includes(lowerQuery)
  );
};

// simple helper that behaves like a write operation to the "database" (in-memory array)
export const addProduct = (product: Omit<Product, 'id'>): Product => {
  // generate a new id; in a real backend this would come from the server
  const newProd: Product = {
    ...product,
    id: String(Date.now()),
  };
  mockProducts.push(newProd);
  return newProd;
};
