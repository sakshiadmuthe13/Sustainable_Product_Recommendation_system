import { useEffect, useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { StatsCard } from '@/components/StatsCard';
import { Package, Leaf, AlertTriangle, XCircle, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EcoScoreBadge } from '@/components/EcoScoreBadge';
import { fetchProducts, fetchStats } from '@/lib/api';
import type { Product, DashboardStats } from '@/types';

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    ecoFriendlyProducts: 0,
    moderateProducts: 0,
    unsafeProducts: 0,
  });
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [statsData, products] = await Promise.all([
          fetchStats(),
          fetchProducts('', 5),
        ]);
        if (!mounted) return;
        setStats(statsData);
        setRecentProducts(products);
      } catch {
        if (!mounted) return;
        setStats({
          totalProducts: 0,
          ecoFriendlyProducts: 0,
          moderateProducts: 0,
          unsafeProducts: 0,
        });
        setRecentProducts([]);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const total = stats.totalProducts || 0;
  const safePct = total ? Math.round((stats.ecoFriendlyProducts / total) * 100) : 0;
  const moderatePct = total ? Math.round((stats.moderateProducts / total) * 100) : 0;
  const unsafePct = total ? Math.round((stats.unsafeProducts / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />
      
      <main className="ml-20 lg:ml-64 transition-all duration-300">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Overview of your sustainable product database
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <StatsCard
              title="Total Products"
              value={stats.totalProducts}
              icon={Package}
              trend="+12% from last month"
              variant="default"
            />
            <StatsCard
              title="Eco-Friendly"
              value={stats.ecoFriendlyProducts}
              icon={Leaf}
              trend={`${safePct}% of total`}
              variant="safe"
            />
            <StatsCard
              title="Moderate"
              value={stats.moderateProducts}
              icon={AlertTriangle}
              trend="Needs review"
              variant="moderate"
            />
            <StatsCard
              title="Unsafe"
              value={stats.unsafeProducts}
              icon={XCircle}
              trend="Action required"
              variant="unsafe"
            />
          </div>

          {/* Charts and Tables Row */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Recent Products */}
            <Card className="shadow-soft">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-semibold">Recent Products</CardTitle>
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors"
                    >
                      <img
                        src={product.imageUrl || product.image_url || ''}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.brand}</p>
                      </div>
                      <EcoScoreBadge score={product.ecoScore} size="sm" showLabel={false} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Distribution Chart */}
            <Card className="shadow-soft">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Product Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Eco-Friendly */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Eco-Friendly</span>
                      <span className="font-medium text-eco-safe">
                        {safePct}%
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-eco-safe transition-all duration-500"
                        style={{ width: `${safePct}%` }}
                      />
                    </div>
                  </div>

                  {/* Moderate */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Moderate</span>
                      <span className="font-medium text-eco-moderate">
                        {moderatePct}%
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-eco-moderate transition-all duration-500"
                        style={{ width: `${moderatePct}%` }}
                      />
                    </div>
                  </div>

                  {/* Unsafe */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Not Eco-Friendly</span>
                      <span className="font-medium text-eco-unsafe">
                        {unsafePct}%
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-eco-unsafe transition-all duration-500"
                        style={{ width: `${unsafePct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="mt-8 p-4 rounded-xl bg-muted/50">
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-foreground">{stats.ecoFriendlyProducts} products</span> are certified eco-friendly.
                    Consider finding alternatives for the{' '}
                    <span className="font-semibold text-eco-unsafe">{stats.unsafeProducts} unsafe products</span>.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
