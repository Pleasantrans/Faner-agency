'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, Users, BarChart3, Activity, DollarSign, Target } from 'lucide-react';

interface AssignedWorkspace {
  id: string;
  name: string;
  email: string;
  stores: number;
  contentGenerated: number;
  leadsCollected: number;
}

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    customersInOrg: 0,
    activeStores: 0,
    monthlyGenerated: 0,
  });
  const [customers, setCustomers] = useState<AssignedWorkspace[]>([]);
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Performance data for charts
  const performanceData = [
    { week: 'Sem 1', content: 12, leads: 35, revenue: 280 },
    { week: 'Sem 2', content: 18, leads: 42, revenue: 350 },
    { week: 'Sem 3', content: 25, leads: 58, revenue: 480 },
    { week: 'Sem 4', content: 31, leads: 71, revenue: 620 },
  ];

  // Customer activity
  const customerActivity = customers.slice(0, 5).map(c => ({
    name: c.name.substring(0, 15),
    content: c.contentGenerated,
    leads: c.leadsCollected,
  }));

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get assigned workspaces
      const { data: assignments } = await supabase
        .from('admin_workspace_assignments')
        .select(`
          workspace_id,
          workspaces (
            id,
            name,
            users (email, full_name)
          )
        `)
        .eq('admin_user_id', user.id);

      if (assignments && assignments.length > 0) {
        const workspaceIds = assignments.map((a: any) => a.workspace_id);

        // Get content count per workspace
        const { data: contentData } = await supabase
          .from('content_library')
          .select('workspace_id')
          .in('workspace_id', workspaceIds);

        // Get leads count per workspace
        const { data: leadsData } = await supabase
          .from('leads')
          .select('workspace_id')
          .in('workspace_id', workspaceIds);

        const workspaceData: AssignedWorkspace[] = assignments.map((a: any) => {
          const wsId = a.workspace_id;
          const contentCount = contentData?.filter(c => c.workspace_id === wsId).length || 0;
          const leadsCount = leadsData?.filter(l => l.workspace_id === wsId).length || 0;

          return {
            id: a.workspaces.id,
            name: a.workspaces.name,
            email: a.workspaces.users?.[0]?.email || 'Unknown',
            stores: contentCount,
            contentGenerated: contentCount,
            leadsCollected: leadsCount,
          };
        });

        const totalContent = contentData?.length || 0;
        const totalLeads = leadsData?.length || 0;

        setCustomers(workspaceData);
        setStats({
          customersInOrg: workspaceData.length,
          activeStores: totalContent,
          monthlyGenerated: Math.floor(totalContent * 0.3), // 30% this month
        });
      } else {
        // No assignments yet
        setCustomers([]);
        setStats({
          customersInOrg: 0,
          activeStores: 0,
          monthlyGenerated: 0,
        });
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-slate-300">Chajman...</div>
      </div>
    );
  }

  return (
    <div className="space-y-5 p-6">
      {/* Overview KPIs */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Kliyan nan òganizasyon ou", value: stats.customersInOrg },
          { label: "Boutik aktif", value: stats.activeStores },
          { label: "Mwa sa a jenere", value: `${stats.monthlyGenerated} stores` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
          >
            <p className="text-[11px] text-slate-400">{kpi.label}</p>
            <p className="mt-2 text-lg font-semibold text-slate-50">
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {/* Customers & Stores */}
      <section className="grid gap-4 md:grid-cols-2">
        {/* Customers */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <h2 className="text-sm font-semibold text-slate-50">
            Kliyan nan òganizasyon ou
          </h2>
          <p className="mt-1 text-[11px] text-slate-400">
            Swiv kliyan FANER AGENCY ou yo ak boutik yo.
          </p>

          <div className="mt-3 space-y-2 text-[11px]">
            {customers.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-400">Pa gen kliyan asiye ankò</p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Super admin ap asiye kliyan ba ou
                </p>
              </div>
            ) : (
              customers.map((c) => (
                <div
                  key={c.email}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 hover:border-emerald-500/30 transition-colors"
                >
                  <div className="flex-1">
                    <p className="text-xs text-slate-100 font-medium">{c.name}</p>
                    <p className="text-[10px] text-slate-400">{c.email}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-[10px] text-emerald-300">
                        {c.contentGenerated} content
                      </span>
                      <span className="text-[10px] text-blue-300">
                        {c.leadsCollected} leads
                      </span>
                    </div>
                  </div>
                  <button className="rounded-lg border border-slate-700 px-3 py-1.5 text-[10px] text-slate-300 hover:border-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/5 transition-colors">
                    Jere
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Stores by platform */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <h2 className="text-sm font-semibold text-slate-50">
            Boutik pa platfòm
          </h2>
          <p className="mt-1 text-[11px] text-slate-400">
            Wè kijan òganizasyon ou a repati sou 5 platfòm yo.
          </p>

          <div className="mt-3 space-y-2 text-[11px]">
            {[
              { platform: "Facebook", count: Math.floor(stats.activeStores * 0.4) },
              { platform: "Instagram", count: Math.floor(stats.activeStores * 0.25) },
              { platform: "TikTok", count: Math.floor(stats.activeStores * 0.2) },
              { platform: "WhatsApp", count: Math.floor(stats.activeStores * 0.1) },
              { platform: "Website", count: Math.floor(stats.activeStores * 0.05) },
            ].map((p) => (
              <div
                key={p.platform}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
              >
                <span className="text-slate-100">{p.platform}</span>
                <span className="text-emerald-300">{p.count} content</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Performance Charts */}
      <section className="grid gap-4 lg:grid-cols-2">
        {/* Monthly Performance */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                Pèfòmans Mwa sa a
              </h2>
              <p className="text-xs text-slate-400 mt-1">Content, leads & revenue</p>
            </div>
            <div className="px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-xs font-medium text-emerald-400">+158% this month</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={performanceData}>
              <defs>
                <linearGradient id="colorContent" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
              <XAxis dataKey="week" stroke="#94a3b8" style={{ fontSize: '11px' }} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '11px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155', 
                  borderRadius: '8px',
                  fontSize: '12px'
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="content" 
                stroke="#10b981" 
                fillOpacity={1} 
                fill="url(#colorContent)" 
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="leads" 
                stroke="#3b82f6" 
                fillOpacity={1} 
                fill="url(#colorLeads)" 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top Customers */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-400" />
                Top Kliyan
              </h2>
              <p className="text-xs text-slate-400 mt-1">Pa aktivite</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={customerActivity} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
              <XAxis type="number" stroke="#94a3b8" style={{ fontSize: '11px' }} />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" style={{ fontSize: '10px' }} width={80} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155', 
                  borderRadius: '8px',
                  fontSize: '12px'
                }} 
              />
              <Bar dataKey="content" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Additional Stats */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-emerald-500/10 to-slate-900/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Avg Content/Client</p>
              <p className="text-2xl font-bold text-slate-50 mt-2">
                {stats.customersInOrg > 0 ? Math.floor(stats.activeStores / stats.customersInOrg) : 0}
              </p>
              <div className="flex items-center gap-1 mt-2 text-xs">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">+23% vs last month</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Target className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-blue-500/10 to-slate-900/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Total Leads Captured</p>
              <p className="text-2xl font-bold text-slate-50 mt-2">
                {customers.reduce((sum, c) => sum + c.leadsCollected, 0).toLocaleString()}
              </p>
              <div className="flex items-center gap-1 mt-2 text-xs">
                <Users className="w-3 h-3 text-blue-400" />
                <span className="text-blue-400">Across all clients</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-purple-500/10 to-slate-900/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Success Rate</p>
              <p className="text-2xl font-bold text-slate-50 mt-2">87%</p>
              <div className="flex items-center gap-1 mt-2 text-xs">
                <Target className="w-3 h-3 text-purple-400" />
                <span className="text-purple-400">Client satisfaction</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <Activity className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>
      </section>

      {/* Organization settings */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <h2 className="text-sm font-semibold text-slate-50">
          Paramèt òganizasyon
        </h2>
        <p className="mt-1 text-[11px] text-slate-400">
          Konfigire òganizasyon ajans ou a (non, slug, baz brand).
        </p>

        <form className="mt-3 grid gap-4 text-xs md:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">
              Non òganizasyon
            </label>
            <input
              type="text"
              placeholder="Faner Agency"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">
              Slug
            </label>
            <input
              type="text"
              placeholder="faner-agency"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-slate-300">
              Koulè aksantiyasyon
            </label>
            <input
              type="color"
              className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900 cursor-pointer"
              defaultValue="#22c55e"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              Anrejistre òganizasyon
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

