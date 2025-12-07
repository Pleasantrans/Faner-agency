'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import Link from 'next/link';
import { 
  FileText, 
  Calendar, 
  CheckCircle, 
  Eye, 
  MousePointerClick, 
  UserPlus, 
  DollarSign,
  Search,
  Sparkles,
  Filter,
  Users,
  TrendingUp,
  Clock,
  Zap,
  ArrowUpRight,
  TrendingDown,
  Activity,
  Target,
  BarChart3,
  PieChart
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function ClientDashboard() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [stats, setStats] = useState({
    postsCreated: 0,
    postsScheduled: 0,
    postsPublished: 0,
    views: 0,
    clicks: 0,
    leads: 0,
    affiliateRevenue: 0,
    contentThisMonth: 0,
    leadsThisMonth: 0,
    revenueGrowth: 0,
  });
  const [loading, setLoading] = useState(true);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [upcomingPosts, setUpcomingPosts] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  
  // Sample data for charts
  const performanceData = [
    { name: 'Lun', posts: 4, leads: 12, revenue: 85 },
    { name: 'Mad', posts: 3, leads: 8, revenue: 65 },
    { name: 'Mèk', posts: 5, leads: 15, revenue: 125 },
    { name: 'Jed', posts: 7, leads: 20, revenue: 180 },
    { name: 'Van', posts: 6, leads: 18, revenue: 150 },
    { name: 'Sam', posts: 8, leads: 25, revenue: 220 },
    { name: 'Dim', posts: 4, leads: 10, revenue: 90 },
  ];

  const platformData = [
    { name: 'Facebook', posts: 45, engagement: 12.5 },
    { name: 'Instagram', posts: 38, engagement: 18.2 },
    { name: 'TikTok', posts: 52, engagement: 25.8 },
    { name: 'Twitter', posts: 28, engagement: 8.4 },
    { name: 'LinkedIn', posts: 15, engagement: 14.3 },
  ];

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('workspace_id')
          .eq('id', user.id)
          .single();

        if (userData?.workspace_id) {
          setWorkspaceId(userData.workspace_id);
          loadStats(userData.workspace_id);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      setLoading(false);
    }
  };

  const loadStats = async (wsId: string) => {
    try {
      // Posts created
      const { count: createdCount } = await supabase
        .from('content_library')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', wsId);

      // Posts scheduled
      const { count: scheduledCount } = await supabase
        .from('posts_scheduled')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', wsId)
        .eq('status', 'scheduled');

      // Posts published
      const { count: publishedCount } = await supabase
        .from('posts_scheduled')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', wsId)
        .eq('status', 'published');

      // Leads
      const { count: leadsCount } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', wsId);

      // Leads this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { count: leadsThisMonth } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', wsId)
        .gte('created_at', startOfMonth.toISOString());

      // Affiliate revenue
      const { data: transactions } = await supabase
        .from('transactions')
        .select('amount')
        .eq('workspace_id', wsId)
        .eq('type', 'affiliate_commission')
        .eq('status', 'completed');

      const revenue = transactions?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0;

      // Top products
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('workspace_id', wsId)
        .order('score', { ascending: false })
        .limit(5);

      setTopProducts(products || []);

      setStats({
        postsCreated: createdCount || 0,
        postsScheduled: scheduledCount || 0,
        postsPublished: publishedCount || 0,
        views: (publishedCount || 0) * 125, // Mock: avg 125 views per post
        clicks: (publishedCount || 0) * 18, // Mock: avg 18 clicks per post
        leads: leadsCount || 0,
        affiliateRevenue: revenue,
        contentThisMonth: Math.floor((createdCount || 0) * 0.3),
        leadsThisMonth: leadsThisMonth || 0,
        revenueGrowth: 12.5, // Mock: 12.5% growth
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="text-lg text-slate-300">Chajman...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-slate-950 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-50">Dashboard Kliyan</h1>
          <p className="text-sm text-slate-400 mt-1">Wè pèfòmans biznis ou an yon kout je</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/ht/client/content"
            className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Kreye Kontni
          </Link>
        </div>
      </div>

      {/* Quick Stats - Modern Cards */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Posts Created */}
        <div className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/50 p-6 hover:border-emerald-500/50 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Kontni kreye</p>
                <p className="text-3xl font-bold text-slate-50 mt-2">{stats.postsCreated}</p>
                <div className="flex items-center gap-1 mt-2 text-xs">
                  <TrendingUp className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">+{stats.contentThisMonth} mwa sa a</span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <FileText className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Posts Published */}
        <div className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/50 p-6 hover:border-blue-500/50 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Posts pibliye</p>
                <p className="text-3xl font-bold text-slate-50 mt-2">{stats.postsPublished}</p>
                <div className="flex items-center gap-1 mt-2 text-xs">
                  <CheckCircle className="w-3 h-3 text-blue-400" />
                  <span className="text-blue-400">{stats.postsScheduled} scheduled</span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Leads */}
        <div className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/50 p-6 hover:border-purple-500/50 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Total leads</p>
                <p className="text-3xl font-bold text-slate-50 mt-2">{stats.leads}</p>
                <div className="flex items-center gap-1 mt-2 text-xs">
                  <ArrowUpRight className="w-3 h-3 text-purple-400" />
                  <span className="text-purple-400">+{stats.leadsThisMonth} mwa sa a</span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Revenue */}
        <div className="group relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/50 p-6 hover:border-yellow-500/50 transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full blur-2xl"></div>
          <div className="relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Revenue afiliasyon</p>
                <p className="text-3xl font-bold text-slate-50 mt-2">${stats.affiliateRevenue.toFixed(2)}</p>
                <div className="flex items-center gap-1 mt-2 text-xs">
                  <TrendingUp className="w-3 h-3 text-yellow-400" />
                  <span className="text-yellow-400">+{stats.revenueGrowth}% this month</span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-yellow-400" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/ht/client/content"
          className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4 hover:border-emerald-500/50 hover:bg-slate-900/80 transition-all group"
        >
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
            <Sparkles className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">Jenere Kontni AI</p>
            <p className="text-xs text-slate-400">Posts, videos, captions</p>
          </div>
        </Link>

        <Link
          href="/ht/client/products"
          className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4 hover:border-blue-500/50 hover:bg-slate-900/80 transition-all group"
        >
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-colors">
            <Search className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">Rechèch Pwodwi</p>
            <p className="text-xs text-slate-400">TikTok, Amazon trends</p>
          </div>
        </Link>

        <Link
          href="/ht/client/funnels"
          className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4 hover:border-purple-500/50 hover:bg-slate-900/80 transition-all group"
        >
          <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
            <Filter className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">Kreye Funnel</p>
            <p className="text-xs text-slate-400">Landing pages, forms</p>
          </div>
        </Link>

        <Link
          href="/ht/client/analytics"
          className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4 hover:border-yellow-500/50 hover:bg-slate-900/80 transition-all group"
        >
          <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center group-hover:bg-yellow-500/20 transition-colors">
            <BarChart3 className="w-5 h-5 text-yellow-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">Analytics</p>
            <p className="text-xs text-slate-400">Detailed reports</p>
          </div>
        </Link>
      </section>

      {/* Main Charts Section */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Performance Over Time */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-50">Pèfòmans 7 Dènye Jou</h2>
              <p className="text-xs text-slate-400 mt-1">Posts, leads & revenue</p>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                <span className="text-xs text-slate-400">Posts</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                <span className="text-xs text-slate-400">Leads</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={performanceData}>
              <defs>
                <linearGradient id="colorPosts" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
              <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '12px' }} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155', 
                  borderRadius: '8px',
                  color: '#f1f5f9'
                }} 
              />
              <Area type="monotone" dataKey="posts" stroke="#10b981" fillOpacity={1} fill="url(#colorPosts)" strokeWidth={2} />
              <Area type="monotone" dataKey="leads" stroke="#3b82f6" fillOpacity={1} fill="url(#colorLeads)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Distribution */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-50">Posts pa Platfòm</h2>
              <p className="text-xs text-slate-400 mt-1">Distribution & engagement</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={platformData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
              <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: '11px' }} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155', 
                  borderRadius: '8px',
                  color: '#f1f5f9'
                }} 
              />
              <Bar dataKey="posts" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom Section: AI Suggestions & Top Products */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* AI Suggestions - Takes 2 columns */}
        <div className="lg:col-span-2 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-slate-900/50 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-slate-50">AI Sijesyon</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-100 mb-1">Kreye 30-day content plan</h3>
                  <p className="text-xs text-slate-400 mb-3">AI ka jenere 1 mwa kontni komplet pou ou an 2 minit!</p>
                  <Link 
                    href="/ht/client/content"
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    <span>Kòmanse kounye a</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                  <Search className="w-5 h-5 text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-100 mb-1">Dekouvri trending products</h3>
                  <p className="text-xs text-slate-400 mb-3">Scan TikTok & Amazon pou jwenn pwodwi k ap vann byen.</p>
                  <Link 
                    href="/ht/client/products"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <span>Kòmanse scan</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                  <Target className="w-5 h-5 text-purple-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-100 mb-1">Optimize conversion rate</h3>
                  <p className="text-xs text-slate-400 mb-3">Funnel ou ka konvèti 25% pi byen ak A/B testing.</p>
                  <Link 
                    href="/ht/client/funnels"
                    className="inline-flex items-center gap-1 text-xs font-medium text-purple-400 hover:text-purple-300 transition-colors"
                  >
                    <span>Aprann plis</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center flex-shrink-0">
                  <Activity className="w-5 h-5 text-yellow-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-100 mb-1">Wè detailed analytics</h3>
                  <p className="text-xs text-slate-400 mb-3">Track {stats.views.toLocaleString()} views & {stats.clicks.toLocaleString()} clicks sa a.</p>
                  <Link 
                    href="/ht/client/analytics"
                    className="inline-flex items-center gap-1 text-xs font-medium text-yellow-400 hover:text-yellow-300 transition-colors"
                  >
                    <span>Wè analytics</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-50">Top Pwodwi</h2>
              <p className="text-xs text-slate-400 mt-1">Pi bon pèfòmans</p>
            </div>
            <Link href="/ht/client/products" className="text-xs text-emerald-400 hover:text-emerald-300">
              Wè tout →
            </Link>
          </div>
          <div className="space-y-3">
            {topProducts.length === 0 ? (
              <div className="text-center py-8">
                <PieChart className="w-12 h-12 mx-auto text-slate-600 mb-2" />
                <p className="text-sm text-slate-400">Pa gen pwodwi ankò</p>
                <Link 
                  href="/ht/client/products"
                  className="inline-block mt-2 text-xs text-emerald-400 hover:text-emerald-300"
                >
                  Ajoute premye pwodwi ou
                </Link>
              </div>
            ) : (
              topProducts.map((product, idx) => (
                <div 
                  key={product.id}
                  className="flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-emerald-400">#{idx + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-100 truncate">{product.name || 'Product ' + (idx + 1)}</p>
                    <p className="text-[10px] text-slate-400">Score: {product.score || 85}/100</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

