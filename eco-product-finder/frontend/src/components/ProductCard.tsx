import { Product } from '@/types';
import { EcoScoreBadge } from './EcoScoreBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
  onViewAlternatives?: (product: Product) => void;
  className?: string;
  linkToDetails?: boolean;
}

export const ProductCard = ({ product, onViewAlternatives, className, linkToDetails = false }: ProductCardProps) => {
  const hasHarmfulIngredients = product.harmfulIngredients.length > 0;

  return (
    <Card className={cn(
      'group overflow-hidden transition-all duration-300 hover:shadow-card hover:-translate-y-1 gradient-card border-border/50',
      className
    )}>
      <Link to={linkToDetails ? `/products/${product.id}` : '#'} className={linkToDetails ? 'block' : 'pointer-events-none'}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={(event) => {
              const target = event.currentTarget;
              target.onerror = null;
              target.src = '/placeholder.svg';
            }}
          />
          <div className="absolute top-3 left-3">
            <EcoScoreBadge score={product.ecoScore} value={product.ecoScoreValue} size="sm" />
          </div>
          {product.certifications.length > 0 && (
            <div className="absolute top-3 right-3 bg-card/90 backdrop-blur-sm rounded-full p-1.5">
              <ShieldCheck className="w-4 h-4 text-eco-safe" />
            </div>
          )}
        </div>
        
        <CardContent className="p-4 space-y-2">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {product.brand}
            </p>
            <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
          </div>
          
          <p className="text-sm text-muted-foreground line-clamp-2">
            {product.description}
          </p>

          {/* keyword badges based on certifications */}
          <div className="flex flex-wrap gap-2 mt-2">
            {['Organic', 'Vegan', 'Cruelty-Free'].map((kw) => {
              const match = kw.toLowerCase().replace('-', ' ');
              if (
                product.certifications.some((c) =>
                  c.toLowerCase().includes(match)
                )
              ) {
                return (
                  <span
                    key={kw}
                    className="text-xs bg-muted px-2 py-0.5 rounded-full"
                  >
                    {kw}
                  </span>
                );
              }
              return null;
            })}
          </div>

          {hasHarmfulIngredients && (
            <div className="flex items-start gap-2 p-2 rounded-lg bg-eco-unsafe-bg/50 border border-eco-unsafe/20">
              <AlertCircle className="w-4 h-4 text-eco-unsafe shrink-0 mt-0.5" />
              <p className="text-xs text-eco-unsafe">
                Contains: {product.harmfulIngredients.slice(0, 2).join(', ')}
                {product.harmfulIngredients.length > 2 && '...'}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <span className="text-lg font-bold text-foreground">₹{product.price}</span>
            <span className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded-full">
              {product.category}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {typeof product.rating === 'number' && (
              <span>
                ⭐ {product.rating.toFixed(1)}/5
                {typeof product.ratingCount === 'number' && product.ratingCount > 0
                  ? ` (${product.ratingCount})`
                  : ''}
              </span>
            )}
          </div>
        </CardContent>
      </Link>

      {product.ecoScore !== 'safe' && onViewAlternatives && (
        <CardFooter className="p-4 pt-0">
          <Button
            variant="eco"
            size="sm"
            className="w-full"
            onClick={() => onViewAlternatives(product)}
          >
            View Sustainable Alternatives
            <ArrowRight className="w-4 h-4" />
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};
