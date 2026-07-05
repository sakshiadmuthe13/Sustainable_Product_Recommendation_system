import { Product } from '@/types';
import { useEffect, useState } from 'react';
import { ProductCard } from './ProductCard';
import { EcoScoreBadge } from './EcoScoreBadge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Leaf, ArrowRight } from 'lucide-react';
import { fetchAlternativesById } from '@/lib/api';

interface AlternativesModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const AlternativesModal = ({ product, isOpen, onClose }: AlternativesModalProps) => {
  if (!product) return null;

  const [alternatives, setAlternatives] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const load = async () => {
      if (!product || !isOpen) return;
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await fetchAlternativesById(product.id);
        setAlternatives(data);
      } catch (err) {
        setLoadError('Unable to load alternatives.');
        setAlternatives([]);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [product, isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Leaf className="w-5 h-5 text-eco-safe" />
            Sustainable Alternatives
          </DialogTitle>
          <DialogDescription>
            Better eco-friendly options for "{product.name}"
          </DialogDescription>
        </DialogHeader>

        {/* Current Product */}
        <div className="p-4 rounded-xl bg-eco-unsafe-bg/30 border border-eco-unsafe/20">
          <p className="text-sm font-medium text-muted-foreground mb-2">Current Product</p>
          <div className="flex items-center gap-4">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-16 h-16 rounded-lg object-cover"
            />
            <div className="flex-1">
              <h4 className="font-semibold text-foreground">{product.name}</h4>
              <p className="text-sm text-muted-foreground">{product.brand}</p>
            </div>
            <EcoScoreBadge score={product.ecoScore} value={product.ecoScoreValue} />
          </div>
        </div>

        {/* Arrow */}
        <div className="flex justify-center py-2">
          <div className="bg-eco-safe/10 rounded-full p-2">
            <ArrowRight className="w-5 h-5 text-eco-safe rotate-90" />
          </div>
        </div>

        {/* Alternatives */}
        <div className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground">
            Recommended Alternatives ({alternatives.length})
          </p>
          
          {loadError ? (
            <div className="text-center py-8 text-muted-foreground">
              <Leaf className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
              <p>{loadError}</p>
            </div>
          ) : isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              <Leaf className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
              <p>Loading alternatives...</p>
            </div>
          ) : alternatives.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {alternatives.map((alt) => (
                <ProductCard key={alt.id} product={alt} linkToDetails />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Leaf className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
              <p>No alternatives found in this category yet.</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
