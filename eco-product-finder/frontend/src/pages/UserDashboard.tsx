import { useMemo, useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { SearchBar } from '@/components/SearchBar';
import { ProductCard } from '@/components/ProductCard';
import { AlternativesModal } from '@/components/AlternativesModal';
import { EcoScoreBadge } from '@/components/EcoScoreBadge';
import { Product, EcoScore } from '@/types';
import { Leaf, Filter, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { fetchProducts, fetchRecommendations, addSearchHistory } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const filterOptions: { label: string; value: EcoScore | 'all' }[] = [
  { label: 'All Products', value: 'all' },
  { label: 'Eco-Friendly', value: 'safe' },
  { label: 'Moderate', value: 'moderate' },
];

const UserDashboard = () => {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [recommended, setRecommended] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<EcoScore | 'all'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuth();

  const ecoFriendlyProducts = useMemo(
    () => allProducts.filter(p => p.ecoScore !== 'unsafe'),
    [allProducts]
  );
  const categoryOptions = useMemo(
    () => Array.from(new Set(ecoFriendlyProducts.map((p) => p.category))),
    [ecoFriendlyProducts]
  );

  const applyFilters = (base: Product[], filter: EcoScore | 'all', category: string) => {
    let filtered = base;
    if (filter !== 'all') {
      filtered = filtered.filter(p => p.ecoScore === filter);
    }
    if (category !== 'all') {
      filtered = filtered.filter(p => p.category === category);
    }
    return filtered;
  };

  const handleSearch = async (query: string) => {
    setLoadError('');
    if (!query.trim()) {
      setProducts(applyFilters(ecoFriendlyProducts, selectedFilter, selectedCategory));
      return;
    }
    try {
      if (user?.id) {
        addSearchHistory(user.id, query).catch(() => undefined);
      }
      const results = await fetchProducts(query, 100);
      const base = results.filter(p => p.ecoScore !== 'unsafe');
      const filtered = applyFilters(base, selectedFilter, selectedCategory);
      setProducts(filtered);
    } catch (err) {
      setProducts([]);
      setLoadError('Unable to search products right now.');
    }
  };

  const handleFilter = (filter: EcoScore | 'all') => {
    setSelectedFilter(filter);
    setProducts(applyFilters(ecoFriendlyProducts, filter, selectedCategory));
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setProducts(applyFilters(ecoFriendlyProducts, selectedFilter, category));
  };

  const handleViewAlternatives = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await fetchProducts('', 100);
        setAllProducts(data);
        setProducts(data.filter(p => p.ecoScore !== 'unsafe'));
        const recs = await fetchRecommendations(undefined, 8);
        setRecommended(recs);
      } catch (err) {
        setLoadError('Unable to load products from the server.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Search Section */}
      <section className="relative py-16 gradient-nature overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-10 left-10 w-20 h-20 rounded-full bg-primary/20 animate-float" />
          <div className="absolute top-32 right-20 w-16 h-16 rounded-full bg-accent/20 animate-float" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-10 left-1/3 w-24 h-24 rounded-full bg-primary/10 animate-float" style={{ animationDelay: '2s' }} />
        </div>

        <div className="container relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary">
              <Leaf className="w-4 h-4" />
              <span className="text-sm font-medium">Find Sustainable Products</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Discover Eco-Friendly Alternatives
            </h1>

            <p className="text-muted-foreground text-lg">
              Search products by name, brand, or category to check their sustainability score.
            </p>

            <SearchBar onSearch={handleSearch} className="mx-auto" />
          </div>
        </div>
      </section>

      {/* Filters, quick actions & Products */}
      <section className="py-12">
        <div className="container space-y-8">
          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 rounded-2xl bg-card border border-border flex flex-col gap-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Discover
              </p>
              <h2 className="text-sm font-semibold text-foreground">
                Recommended
              </h2>
              <p className="text-xs text-muted-foreground">
                See eco-friendly picks tailored just for you.
              </p>
              <div className="flex gap-2 mt-1">
                <Button size="sm" variant="outline" asChild>
                  <a href="/recommendations">Recommendations</a>
                </Button>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border flex flex-col gap-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Account
              </p>
              <h2 className="text-sm font-semibold text-foreground">
                Profile & how it works
              </h2>
              <p className="text-xs text-muted-foreground">
                Visit your profile or learn how the system scores products.
              </p>
              <div className="flex gap-2 mt-1">
                <Button size="sm" variant="outline" asChild>
                  <a href="/profile">Profile</a>
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <a href="/about">How it works</a>
                </Button>
              </div>
            </div>
          </div>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4 mb-8">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Filter className="w-4 h-4" />
              <span className="text-sm font-medium">Filter:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {filterOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={selectedFilter === option.value ? 'default' : 'secondary'}
                  size="sm"
                  onClick={() => handleFilter(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-sm font-medium text-muted-foreground">Category:</span>
              <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categoryOptions.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="text-sm text-muted-foreground w-full md:w-auto md:text-right">
              {products.length} products found
            </div>
          </div>

          {/* Products Grid */}
          {loadError ? (
            <div className="text-center py-16">
              <Leaf className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-xl font-semibold text-foreground mb-2">{loadError}</h3>
              <p className="text-muted-foreground">Make sure the backend server is running.</p>
            </div>
          ) : isLoading ? (
            <div className="text-center py-16">
              <Leaf className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-muted-foreground">Loading products...</p>
            </div>
          ) : products.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product, index) => (
                <div
                  key={product.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <ProductCard
                    product={product}
                    onViewAlternatives={handleViewAlternatives}
                    linkToDetails
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Leaf className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No products found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
            </div>
          )}
        </div>
      </section>

      {/* Recommended Section */}
      <section className="py-12 border-t border-border">
        <div className="container">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 rounded-xl bg-eco-safe-bg">
              <Sparkles className="w-5 h-5 text-eco-safe" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Recommended for You</h2>
              <p className="text-muted-foreground">Top eco-friendly products you'll love</p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.slice(0, 4).map((product, index) => (
              <div
                key={product.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Eco Score Legend */}
      <section className="py-12 border-t border-border bg-muted/30">
        <div className="container">
          <h3 className="text-xl font-bold text-foreground mb-6 text-center">
            Understanding Eco-Scores
          </h3>
          <div className="grid gap-4 md:grid-cols-3 max-w-3xl mx-auto">
            <div className="p-6 rounded-2xl bg-card border border-border text-center">
              <EcoScoreBadge score="safe" size="lg" />
              <p className="mt-4 text-sm text-muted-foreground">
                Products with natural ingredients and eco-certifications.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-card border border-border text-center">
              <EcoScoreBadge score="moderate" size="lg" />
              <p className="mt-4 text-sm text-muted-foreground">
                Contains some synthetic ingredients. Use with awareness.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Alternatives Modal */}
      <AlternativesModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default UserDashboard;
