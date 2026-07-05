import { Navbar } from '@/components/Navbar';
import { Leaf, Search, Recycle, ShieldCheck } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container py-12 space-y-12">
        <section className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Leaf className="w-4 h-4" />
            How EcoFinder Works
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            Understand the impact of your daily products.
          </h1>
          <p className="text-muted-foreground text-lg">
            EcoFinder is a demo tool that helps you explore the environmental footprint of cosmetic products,
            highlighting safer alternatives whenever possible.
          </p>
        </section>

        <section className="grid gap-8 md:grid-cols-3">
          <div className="p-6 rounded-2xl bg-card border border-border space-y-3">
            <Search className="w-6 h-6 text-primary" />
            <h2 className="font-semibold text-foreground">1. Search products</h2>
            <p className="text-sm text-muted-foreground">
              Use the dashboard or dedicated search page to find products by name, brand, or category.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border space-y-3">
            <ShieldCheck className="w-6 h-6 text-eco-safe" />
            <h2 className="font-semibold text-foreground">2. Review eco scores</h2>
            <p className="text-sm text-muted-foreground">
              Each product has an eco score based on a mock analysis of its ingredients and certifications.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-card border border-border space-y-3">
            <Recycle className="w-6 h-6 text-eco-moderate" />
            <h2 className="font-semibold text-foreground">3. Switch to alternatives</h2>
            <p className="text-sm text-muted-foreground">
              For unsafe options, EcoFinder suggests eco-friendlier alternatives in the same category.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default About;

