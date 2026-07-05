import { useState, useMemo, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { SearchBar } from '@/components/SearchBar';
import { ProductCard } from '@/components/ProductCard';
import type { Product } from '@/types';
import { Leaf, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { fetchProducts, addSearchHistory } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const ProductSearch = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [baseProducts, setBaseProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  // filter states
  // individual categories including the new haircare/skincare/makeup options
  // show only the core beauty categories per new requirements
  const allCategories = [
    'Skincare',
    'Haircare',
    'Makeup',
  ];
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const [sustainability, setSustainability] = useState<'all' | 'green' | 'yellowgreen'>('all');

  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1500]);

  const [ecoFeatures, setEcoFeatures] = useState({
    organic: false,
    vegan: false,
    crueltyFree: false,
    zeroWaste: false,
    carbonNeutral: false,
    recyclable: false,
  });

  const [sortBy, setSortBy] = useState<'sustainable' | 'rating' | 'price' | 'reviews'>('sustainable');

  const loadProducts = async (query: string) => {
    setIsLoading(true);
    setLoadError('');
    try {
      if (user?.id && query.trim()) {
        addSearchHistory(user.id, query).catch(() => undefined);
      }
      const data = await fetchProducts(query, 100);
      setBaseProducts(data);
      setSearchQuery(query);
    } catch (err) {
      setLoadError('Unable to load products from the server.');
      setBaseProducts([]);
    } finally {
      setIsLoading(false);
    }
  };

  // apply search + filters
  const filteredProducts = useMemo(() => {
    let results = baseProducts;

    // category filter (if selections exist)
    if (selectedCategories.length > 0) {
      results = results.filter((p) =>
        selectedCategories.includes(p.category)
      );
    }

    // sustainability filter
    if (sustainability === 'green') {
      results = results.filter((p) => p.ecoScoreValue >= 70);
    } else if (sustainability === 'yellowgreen') {
      results = results.filter((p) => p.ecoScoreValue >= 40);
    }

    // price filter (values in ₹)
    results = results.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
    );

    // eco features - simple checks on certifications
    if (ecoFeatures.organic) {
      results = results.filter((p) =>
        p.certifications.some((c) => /organic/i.test(c))
      );
    }
    if (ecoFeatures.vegan) {
      results = results.filter((p) =>
        p.certifications.some((c) => /vegan/i.test(c))
      );
    }
    if (ecoFeatures.crueltyFree) {
      results = results.filter((p) =>
        p.certifications.some((c) => /cruelty/i.test(c))
      );
    }
    // other features could be appended similarly, omitted for brevity

    // sort
    if (sortBy === 'price') {
      results = [...results].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'sustainable') {
      results = [...results].sort((a, b) => b.ecoScoreValue - a.ecoScoreValue);
    }
    // rating and reviews not available on mock data

    return results;
  }, [searchQuery, selectedCategories, sustainability, priceRange, ecoFeatures, sortBy]);

  // update products state when filters/search change
  useEffect(() => {
    setProducts(filteredProducts);
  }, [filteredProducts]);

  useEffect(() => {
    loadProducts('');
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Search Section */}
      <section className="relative py-12 gradient-nature overflow-hidden">
        <div className="container relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary">
              <Leaf className="w-4 h-4" />
              <span className="text-sm font-medium">Search the product database</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Search Products
            </h1>

            <p className="text-muted-foreground text-lg">
              Find eco-friendly alternatives for any product
            </p>

            <SearchBar
              onSearch={loadProducts}
              placeholder="Search for shampoo, detergent, toothpaste..."
              className="mx-auto"
            />
          </div>
        </div>
      </section>

      {/* Results + helper info */}
      <section className="py-12">
        <div className="container grid gap-8 lg:grid-cols-[3fr,1fr]">
          <div>
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Filter className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Showing{' '}
                  <span className="font-semibold text-foreground">
                    {products.length}
                  </span>{' '}
                  product{products.length === 1 ? '' : 's'}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  loadProducts('');
                  setSelectedCategories([]);
                  setSustainability('all');
                  setPriceRange([0, 1500]);
                  setEcoFeatures({
                    organic: false,
                    vegan: false,
                    crueltyFree: false,
                    zeroWaste: false,
                    carbonNeutral: false,
                    recyclable: false,
                  });
                  setSortBy('sustainable');
                }}
              >
                Reset filters
              </Button>
            </div>

            {loadError ? (
              <div className="text-center py-16 text-muted-foreground">
                <Leaf className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {loadError}
                </h3>
                <p>Make sure the backend server is running.</p>
              </div>
            ) : isLoading ? (
              <div className="text-center py-16 text-muted-foreground">
                <Leaf className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                Loading products...
              </div>
            ) : products.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    linkToDetails
                    onViewAlternatives={() =>
                      alert(`Showing alternatives for ${product.name}`)
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <Leaf className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  No products found matching your criteria
                </h3>
                <p>Try adjusting your filters or search terms</p>
              </div>
            )}
          </div>

          {/* Informational + filters sidebar */}
          <aside className="space-y-4">
            <div className="p-4 rounded-2xl bg-card border border-border space-y-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Filters
              </p>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium">Category</p>
                  <div className="flex flex-col space-y-1">
                    {allCategories.map((cat) => (
                      <label key={cat} className="inline-flex items-center gap-2">
                        <Checkbox
                          checked={selectedCategories.includes(cat)}
                          onCheckedChange={(v) => {
                            const checked = !!v;
                            setSelectedCategories((prev) => {
                              if (checked) return [...prev, cat];
                              return prev.filter((c) => c !== cat);
                            });
                          }}
                        />
                        {cat}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium">Sustainability score</p>
                  <div className="flex flex-col space-y-1">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="score"
                        checked={sustainability === 'all'}
                        onChange={() => setSustainability('all')}
                      />
                      All Products
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="score"
                        checked={sustainability === 'green'}
                        onChange={() => setSustainability('green')}
                      />
                      Green Only (70-100%)
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="score"
                        checked={sustainability === 'yellowgreen'}
                        onChange={() => setSustainability('yellowgreen')}
                      />
                      Yellow &amp; Green (40-100%)
                    </label>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium">Price Range</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs">₹{priceRange[0]}</span>
                    <Slider
                      className="flex-1"
                      value={priceRange}
                      onValueChange={(val) => setPriceRange(val as [number, number])}
                      max={1500}
                    />
                    <span className="text-xs">₹{priceRange[1]}</span>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium">Eco Features</p>
                  <div className="flex flex-col space-y-1">
                    <label className="inline-flex items-center gap-2">
                      <Checkbox
                        checked={ecoFeatures.organic}
                        onCheckedChange={(v) =>
                          setEcoFeatures((e) => ({ ...e, organic: !!v }))
                        }
                      />
                      Organic
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <Checkbox
                        checked={ecoFeatures.vegan}
                        onCheckedChange={(v) =>
                          setEcoFeatures((e) => ({ ...e, vegan: !!v }))
                        }
                      />
                      Vegan
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <Checkbox
                        checked={ecoFeatures.crueltyFree}
                        onCheckedChange={(v) =>
                          setEcoFeatures((e) => ({ ...e, crueltyFree: !!v }))
                        }
                      />
                      Cruelty-Free
                    </label>
                    {/* additional feature toggles can go here */}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium">Sort By</p>
                  <div className="flex flex-col space-y-1">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="sort"
                        checked={sortBy === 'sustainable'}
                        onChange={() => setSortBy('sustainable')}
                      />
                      Most Sustainable
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="sort"
                        checked={sortBy === 'rating'}
                        onChange={() => setSortBy('rating')}
                      />
                      Highest Rating
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="sort"
                        checked={sortBy === 'price'}
                        onChange={() => setSortBy('price')}
                      />
                      Lowest Price
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="sort"
                        checked={sortBy === 'reviews'}
                        onChange={() => setSortBy('reviews')}
                      />
                      Most Reviews
                    </label>
                    {/* rating/reviews would require additional data */}
                  </div>
                </div>
              </div>
            </div>

            {/* helper info below filters */}
            <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                How to use search
              </p>
              <p className="text-sm text-muted-foreground">
                Type a product name, brand, or category such as “serum” or
                “NaturGlow”. Click any card to open full eco details and
                ingredient breakdown.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-card border border-border space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Eco-score tips
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li><span className="font-medium">Safe</span>: mostly natural ingredients and strong certifications.</li>
                <li><span className="font-medium">Moderate</span>: mixed formulas – use with awareness.</li>
                <li><span className="font-medium">Unsafe</span>: known harmful chemicals – look for alternatives.</li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-muted/60 border border-border space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Next steps
              </p>
              <p className="text-sm text-muted-foreground">
                Want curated picks instead of searching? Visit the{' '}
                <a href="/recommendations" className="text-primary underline underline-offset-2">
                  Recommendations
                </a>{' '}
                page for top eco‑friendly options.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default ProductSearch;
