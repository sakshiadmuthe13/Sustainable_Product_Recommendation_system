import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { mockProducts } from '@/data/mockProducts';
import type { Product } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Leaf, Scale } from 'lucide-react';

const CompareProducts = () => {
  const [firstId, setFirstId] = useState<string | undefined>();
  const [secondId, setSecondId] = useState<string | undefined>();

  const firstProduct = mockProducts.find((p) => p.id === firstId);
  const secondProduct = mockProducts.find((p) => p.id === secondId);

  const products: Product[] = mockProducts;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container py-10 space-y-8">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10">
            <Scale className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Compare Products
            </h1>
            <p className="text-muted-foreground text-sm md:text-base">
              Select two products to compare their eco scores, ingredients, and certifications.
            </p>
          </div>
        </div>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">First product</p>
            <Select value={firstId} onValueChange={setFirstId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a product" />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} — {p.brand}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">Second product</p>
            <Select value={secondId} onValueChange={setSecondId}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a product" />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} — {p.brand}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">
                {firstProduct ? firstProduct.name : 'Select first product'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {firstProduct ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Brand: {firstProduct.brand}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Category: {firstProduct.category}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Eco score: {firstProduct.ecoScore} ({firstProduct.ecoScoreValue}/100)
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Harmful ingredients:{" "}
                    {firstProduct.harmfulIngredients.length > 0
                      ? firstProduct.harmfulIngredients.join(', ')
                      : 'None listed'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Certifications:{" "}
                    {firstProduct.certifications.length > 0
                      ? firstProduct.certifications.join(', ')
                      : 'None listed'}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Choose a product to see its details here.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">
                {secondProduct ? secondProduct.name : 'Select second product'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {secondProduct ? (
                <>
                  <p className="text-sm text-muted-foreground">
                    Brand: {secondProduct.brand}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Category: {secondProduct.category}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Eco score: {secondProduct.ecoScore} ({secondProduct.ecoScoreValue}/100)
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Harmful ingredients:{" "}
                    {secondProduct.harmfulIngredients.length > 0
                      ? secondProduct.harmfulIngredients.join(', ')
                      : 'None listed'}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Certifications:{" "}
                    {secondProduct.certifications.length > 0
                      ? secondProduct.certifications.join(', ')
                      : 'None listed'}
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Choose a product to see its details here.
                </p>
              )}
            </CardContent>
          </Card>
        </section>

        {!firstProduct && !secondProduct && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Leaf className="w-4 h-4" />
            Select any two products from the mock list above to start comparing.
          </div>
        )}
      </main>
    </div>
  );
};

export default CompareProducts;

