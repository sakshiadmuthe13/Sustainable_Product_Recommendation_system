import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { EcoScoreBadge } from '@/components/EcoScoreBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Leaf, ShoppingCart, Star } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import type { Product } from '@/types';
import { fetchProductById, fetchAlternativesById, fetchPriceCompare, addWishlistItem } from '@/lib/api';

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [alternatives, setAlternatives] = useState<Product[]>([]);
  const [priceOffers, setPriceOffers] = useState<import('@/types').PriceOffer[]>([]);
  const [priceMessage, setPriceMessage] = useState('');
  const [priceConfigured, setPriceConfigured] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await fetchProductById(id);
        setProduct(data);
        const recs = await fetchAlternativesById(id);
        setAlternatives(recs);
        const priceData = await fetchPriceCompare(data.name);
        setPriceOffers(priceData.offers || []);
        setPriceConfigured(priceData.configured || {});
        setPriceMessage(priceData.message || '');
      } catch (err) {
        setLoadError('Unable to load product details.');
        setProduct(null);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    const root = document.querySelector('[data-clean-bullets="true"]');
    if (!root) return;
    root.querySelectorAll('li').forEach((li) => {
      if (!li.textContent) return;
      li.textContent = li.textContent
        .replace(/â€¢|Ã¢â‚¬Â¢|•/g, '')
        .replace(/^[^A-Za-z0-9]+/, '')
        .trim();
    });
  }, [product, alternatives]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container py-16 text-center text-muted-foreground">
          Loading product details...
        </main>
      </div>
    );
  }

  if (loadError || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Product not found</h1>
          <p className="text-muted-foreground mb-6">
            {loadError || 'The product you are looking for does not exist in the database.'}
          </p>
          <Button asChild>
            <Link to="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
        </main>
      </div>
    );
  }

  const handleAddToCart = async () => {
    if (!user?.id) {
      toast({ title: 'Login required', description: 'Please log in to add items to wishlist.' });
      return;
    }
    try {
      await addWishlistItem(user.id, product.id);
      toast({
        title: 'Added to wishlist',
        description: `"${product.name}" has been added to your wishlist.`,
      });
    } catch {
      toast({
        title: 'Wishlist update failed',
        description: 'Could not add this item to wishlist.',
      });
    }
  };

  const cleanText = (value: string) => {
    return value
      .replace(/â€¢/g, '')
      .replace(/[•\u2022]/g, '')
      .replace(/^[^A-Za-z0-9]+/, '')
      .trim();
  };

  const cleanIngredients = product.ingredients.map(cleanText);
  const cleanHarmful = product.harmfulIngredients.map(cleanText);
  const cleanConcerns = (product.concerns || []).map(cleanText);
  const cleanCerts = product.certifications.map(cleanText);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container py-10 space-y-10" data-clean-bullets="true">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/dashboard">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to dashboard
          </Link>
        </Button>

        <section className="grid gap-8 lg:grid-cols-[2fr,1fr]">
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-64">
                <div className="relative rounded-2xl overflow-hidden bg-muted aspect-[4/5]">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    onError={(event) => {
                      const target = event.currentTarget;
                      target.onerror = null;
                      target.src = '/placeholder.svg';
                    }}
                  />
                  <div className="absolute top-3 left-3">
                    <EcoScoreBadge
                      score={product.ecoScore}
                      value={product.ecoScoreValue}
                    />
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    {product.brand}
                  </p>
                  <h1 className="text-3xl font-bold text-foreground">
                    {product.name}
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    Category: {product.category}
                  </p>
                </div>

                <p className="text-muted-foreground leading-relaxed">
                  {product.description}
                </p>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-foreground">
                      ₹{product.price}
                    </span>
                    {typeof product.rating === 'number' && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span>{product.rating.toFixed(1)}/5</span>
                        {typeof product.ratingCount === 'number' && product.ratingCount > 0 && (
                          <span className="text-xs text-muted-foreground">
                            ({product.ratingCount} reviews)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div>
                    <Button size="lg" onClick={handleAddToCart}>
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Add to Wishlist
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardContent className="p-5 space-y-3">
                  <h2 className="font-semibold text-foreground">Ingredients</h2>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {cleanIngredients.map((ing) => (
                      <li key={ing}>• {ing}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-3">
                  <h2 className="font-semibold text-foreground text-eco-unsafe">
                    Harmful Ingredients
                  </h2>
                  {cleanHarmful.length > 0 ? (
                    <ul className="text-sm text-eco-unsafe space-y-1">
                      {cleanHarmful.map((ing) => (
                        <li key={ing}>• {ing}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {product.ecoScore === 'moderate'
                        ? 'No harmful ingredients listed. The eco-score may be moderate due to other factors.'
                        : 'No harmful ingredients listed.'}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-3">
                  <h2 className="font-semibold text-foreground">
                    Concerns
                  </h2>
                  {cleanConcerns.length > 0 ? (
                    <div className="text-sm text-muted-foreground space-y-1">
                      {cleanConcerns.map((concern) => (
                        <p key={concern}>{concern}</p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No specific concerns listed for this product.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="hidden">
                <CardContent className="p-5 space-y-3">
                  <h2 className="font-semibold text-foreground">
                    Concerns
                  </h2>
                  {cleanConcerns.length > 0 ? (
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {cleanConcerns.map((concern) => (
                        <li key={concern}>â€¢ {concern}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No specific concerns listed for this product.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-3">
                  <h2 className="font-semibold text-foreground flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-eco-safe" />
                    Certifications
                  </h2>
                  {cleanCerts.length > 0 ? (
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {cleanCerts.map((cert) => (
                        <li key={cert}>• {cert}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No certifications listed for this product.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          <aside className="space-y-4">
            <Card>
              <CardContent className="p-5 space-y-3">
                <h2 className="font-semibold text-foreground">
                  Eco score overview
                </h2>
                <p className="text-sm text-muted-foreground">
                  This score is based on ingredients, certifications, and
                  environmental impact indicators in the mock data.
                </p>
              </CardContent>
            </Card>
          </aside>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-eco-safe-bg">
              <Leaf className="w-5 h-5 text-eco-safe" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Recommended eco alternatives
              </h2>
              <p className="text-sm text-muted-foreground">
                Safer and more sustainable options in the same category.
              </p>
            </div>
          </div>

          {alternatives.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {alternatives.map((alt) => (
                <ProductCard key={alt.id} product={alt} linkToDetails />
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Leaf className="w-4 h-4" />
              {product.ecoScore === 'safe'
                ? 'This product is already eco-friendly. No alternatives needed.'
                : 'No specific alternatives available yet for this product.'}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-eco-safe-bg">
              <Leaf className="w-5 h-5 text-eco-safe" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">
                Price Comparison
              </h2>
              <p className="text-sm text-muted-foreground">
                Compare prices across Flipkart, Amazon, and Nykaa.
              </p>
            </div>
          </div>

          {priceMessage && (
            <div className="text-sm text-muted-foreground">
              {priceMessage}
            </div>
          )}

          <div className="text-xs text-muted-foreground">
            Configured: Flipkart {priceConfigured.flipkart ? 'yes' : 'no'}, Amazon {priceConfigured.amazon ? 'yes' : 'no'}, Nykaa {priceConfigured.nykaa ? 'yes' : 'no'}
          </div>

          {priceOffers.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {priceOffers.map((offer) => (
                <Card key={`${offer.site}-${offer.url}`}>
                  <CardContent className="p-4 space-y-2">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      {offer.site}
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {offer.title}
                    </p>
                    <p className="text-lg font-bold text-foreground">â‚¹{offer.price}</p>
                    <a
                      href={offer.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-primary underline underline-offset-2"
                    >
                      View on {offer.site}
                    </a>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">
              No price offers available yet.
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default ProductDetails;
