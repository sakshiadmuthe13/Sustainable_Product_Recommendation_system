import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Leaf, Shield, Search, Recycle, ArrowRight, CheckCircle } from 'lucide-react';
import heroImage from '@/assets/hero-nature.jpg';

const features = [
  {
    icon: Search,
    title: 'Smart Product Search',
    description: 'Find any cosmetic product and instantly check its eco-friendliness score.',
  },
  {
    icon: Shield,
    title: 'Ingredient Analysis',
    description: 'Identify harmful chemicals and toxins hidden in your everyday products.',
  },
  {
    icon: Recycle,
    title: 'Green Alternatives',
    description: 'Discover sustainable alternatives that are better for you and the planet.',
  },
];

const stats = [
  { value: '10,000+', label: 'Products Analyzed' },
  { value: '500+', label: 'Harmful Chemicals Detected' },
  { value: '2,000+', label: 'Eco Alternatives Found' },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroImage}
            alt="Nature background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/95 via-primary/85 to-primary/70" />
        </div>

        <div className="container relative z-10 py-24 md:py-32 lg:py-40">
          <div className="max-w-3xl space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 animate-fade-in">
              <Leaf className="w-4 h-4 text-primary-foreground" />
              <span className="text-sm font-medium text-primary-foreground">
                Sustainable Product Finder
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight animate-slide-up">
              Make Smarter,{' '}
              <span className="text-primary-foreground/80">Greener</span> Choices
            </h1>

            {/* Description */}
            <p className="text-lg md:text-xl text-primary-foreground/80 max-w-2xl animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Discover eco-friendly cosmetics, identify harmful ingredients, and find sustainable 
              alternatives that protect both your health and the environment.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Button size="xl" variant="hero-outline" asChild>
                <Link to="/register">
                  Get Started Free
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button size="xl" variant="hero-outline" asChild>
                <Link to="/login">
                  Sign In
                </Link>
              </Button>
            </div>

            {/* Trust Points */}
            <div className="flex flex-wrap gap-6 pt-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              {['AI-Powered Analysis', 'Trusted Database', 'Free to Use'].map((point) => (
                <div key={point} className="flex items-center gap-2 text-primary-foreground/80">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Wave */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path
              d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              className="fill-background"
            />
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 border-b border-border">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="text-center animate-scale-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <p className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</p>
                <p className="text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Our smart system analyzes products and helps you make sustainable choices.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group p-8 rounded-2xl bg-card border border-border shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-nature">
        <div className="container text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              Ready to Go Green?
            </h2>
            <p className="text-lg text-muted-foreground">
              Join thousands of conscious consumers making sustainable choices every day.
            </p>
            <Button size="xl" asChild>
              <Link to="/register">
                Start Your Journey
                <Leaf className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-primary rounded-full p-1.5">
                <Leaf className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">
                Eco<span className="text-primary">Finder</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 Smart System for Sustainable Product Recommendation. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;