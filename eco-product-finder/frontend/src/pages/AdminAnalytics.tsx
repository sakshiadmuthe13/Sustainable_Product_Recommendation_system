import { useEffect, useState } from 'react';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Package, Leaf, AlertTriangle, XCircle, Download, FileText, Mail } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { fetchStats } from '@/lib/api';
import type { DashboardStats } from '@/types';

const AdminAnalytics = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    ecoFriendlyProducts: 0,
    moderateProducts: 0,
    unsafeProducts: 0,
  });

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await fetchStats();
        if (!mounted) return;
        setStats(data);
      } catch {
        if (!mounted) return;
        setStats({
          totalProducts: 0,
          ecoFriendlyProducts: 0,
          moderateProducts: 0,
          unsafeProducts: 0,
        });
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  // Mocked top-level metrics for demo (matching requested values)
  const totalSearches = 35678;
  const activeUsers = 1850;
  const recommendations = 12456;
  const avgRating = 4.5;

  const { toast } = useToast();

  const handleExportCSV = () => {
    const rows = [
      ['metric','value'],
      ['total_searches', totalSearches],
      ['active_users', activeUsers],
      ['recommendations', recommendations],
      ['avg_rating', avgRating]
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'analytics_report.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'CSV exported', description: 'analytics_report.csv downloaded' });
  };

  const handleDownloadPDF = () => {
    // Demo placeholder: download a simple text file named .pdf
    const blob = new Blob([`Analytics Report - ${new Date().toLocaleDateString()}`], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'analytics_report.pdf';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'PDF downloaded', description: 'analytics_report.pdf (placeholder)' });
  };

  const handleEmailReport = () => {
    toast({ title: 'Email sent', description: 'Report emailed to recipients (demo).' });
  };

  const total = stats.totalProducts || 0;
  const safePct = total ? Math.round((stats.ecoFriendlyProducts / total) * 100) : 0;
  const moderatePct = total ? Math.round((stats.moderateProducts / total) * 100) : 0;
  const unsafePct = total ? Math.round((stats.unsafeProducts / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />

      <main className="ml-20 lg:ml-64 transition-all duration-300">
        <div className="p-6 lg:p-8 space-y-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                  Analytics & Reports
                </h1>
                <p className="text-muted-foreground text-sm md:text-base">
                  Date Range:
                  <select className="ml-2 bg-card border border-border rounded-md px-2 py-1">
                    <option>Last 7 Days</option>
                    <option selected>Last 30 Days</option>
                    <option>Last 90 Days</option>
                    <option>Custom Range</option>
                  </select>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleDownloadPDF}>
                <Download className="w-4 h-4 mr-2" /> Download Report (PDF)
              </Button>
              <Button variant="ghost" size="sm" onClick={handleExportCSV}>
                <FileText className="w-4 h-4 mr-2" /> Export Data (CSV)
              </Button>
              <Button size="sm" onClick={handleEmailReport}>
                <Mail className="w-4 h-4 mr-2" /> Email Report
              </Button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            <Card>
              <CardHeader className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-sm font-medium">Total Searches</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">{totalSearches.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">+12% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex items-center gap-2">
                <Package className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">{activeUsers.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">+8% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-eco-safe" />
                <CardTitle className="text-sm font-medium">Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">{recommendations.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Generated this month</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-sm font-medium">Avg. Rating</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">{avgRating}/5</p>
                <p className="text-xs text-muted-foreground">+0.2 from last month</p>
              </CardContent>
            </Card>

          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader className="flex items-center gap-2">
                <Package className="w-4 h-4 text-muted-foreground" />
                <CardTitle className="text-sm font-medium">Total products</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-foreground">
                  {stats.totalProducts}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-eco-safe" />
                <CardTitle className="text-sm font-medium">Eco-friendly</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xl font-semibold text-foreground">
                  {stats.ecoFriendlyProducts} ({safePct}%)
                </p>
                <Progress value={safePct} className="h-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-eco-moderate" />
                <CardTitle className="text-sm font-medium">Moderate / Unsafe</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-xl font-semibold text-foreground">
                  {stats.moderateProducts + stats.unsafeProducts}
                </p>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex items-center justify-between">
                    <span>Moderate</span>
                    <span>{moderatePct}%</span>
                  </div>
                  <Progress value={moderatePct} className="h-1.5" />
                  <div className="flex items-center justify-between mt-1">
                    <span className="flex items-center gap-1">
                      <XCircle className="w-3 h-3 text-eco-unsafe" />
                      Unsafe
                    </span>
                    <span>{unsafePct}%</span>
                  </div>
                  <Progress value={unsafePct} className="h-1.5" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search trends chart */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Product Searches Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-48 w-full relative">
                  {/* simple SVG line chart placeholder with peak annotation */}
                  <svg viewBox="0 0 600 160" className="w-full h-full">
                    <polyline fill="none" stroke="#34D399" strokeWidth="3" points="0,120 80,90 160,100 240,60 320,80 400,45 480,30 560,50 600,40" />
                    <circle cx="400" cy="45" r="4" fill="#10B981" />
                    <text x="400" y="25" fontSize="12" fill="#374151">Peak: Feb 15 (1,500 searches)</text>
                  </svg>
                </div>
              </CardContent>
            </Card>

            {/* Top categories */}
            <Card>
              <CardHeader>
                <CardTitle>Most Searched Categories</CardTitle>
              </CardHeader>
              <CardContent>
                {['Skincare','Haircare','Makeup'].map((name, idx) => {
                  // assign some placeholder percentages for demo purposes
                  const pct = [45, 35, 20][idx] || 0;
                  return (
                    <div key={name} className="mb-3">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span>{name}</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                        <div style={{ width: `${pct}%` }} className="h-full bg-eco-safe" />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Engagement + eco impact + top products */}
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>User Activity Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm">
                  <li>• Daily Active Users: 850</li>
                  <li>• Avg. Searches per User: 3.2</li>
                  <li>• Avg. Session Duration: 4m 30s</li>
                  <li>• Products Saved: 2,340</li>
                  <li>• Comparisons Made: 1,890</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Environmental Impact</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm">
                  <li>🌍 Estimated CO2 Saved: 125 kg</li>
                  <li>🌱 Eco Products Recommended: 8,500</li>
                  <li>💚 Users Making Greener Choices: 78%</li>
                  <li>🔄 Product Swaps Made: 3,450</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Products (This Month)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm">
                  <p className="font-medium">Most Viewed:</p>
                  <ol className="list-decimal list-inside mb-3">
                    <li>Organic Shampoo - 1,250 views</li>
                    <li>Natural Soap - 980 views</li>
                    <li>Bamboo Toothbrush - 850 views</li>
                  </ol>
                  <p className="font-medium">Most Recommended:</p>
                  <ol className="list-decimal list-inside">
                    <li>Eco Detergent - 890 times</li>
                    <li>Plant-Based Soap - 750 times</li>
                    <li>Organic Deodorant - 680 times</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminAnalytics;
