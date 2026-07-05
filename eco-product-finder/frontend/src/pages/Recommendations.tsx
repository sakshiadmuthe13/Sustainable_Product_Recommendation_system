import { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { ProductCard } from '@/components/ProductCard';
import type { Product } from '@/types';
import { Leaf, Sparkles } from 'lucide-react';
import { fetchRecommendations } from '@/lib/api';

const Recommendations = () => {
  const [recommended, setRecommended] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await fetchRecommendations(undefined, 12);
        setRecommended(data);
      } catch (err) {
        setLoadError('Unable to load recommendations.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container py-10 space-y-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-eco-safe-bg">
            <Sparkles className="w-5 h-5 text-eco-safe" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Recommended Eco-Friendly Products
            </h1>
            <p className="text-muted-foreground text-sm md:text-base">
              Curated products with the highest eco scores from the mock database.
            </p>
          </div>
        </div>

        {loadError ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Leaf className="w-4 h-4" />
            {loadError}
          </div>
        ) : isLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Leaf className="w-4 h-4" />
            Loading recommendations...
          </div>
        ) : recommended.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recommended.map((product) => (
              <ProductCard key={product.id} product={product} linkToDetails />
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Leaf className="w-4 h-4" />
            No eco-friendly products available yet.
          </div>
        )}
      </main>
    </div>
  );
};

export default Recommendations;
