'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { TrendingUp, Users, FileText, Target, Activity, ArrowUpRight } from 'lucide-react';

export default function SuperAdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalOrganizations: 0,
    storesGenerated: 0,
    productsManaged: 0,
  });
  const [admins, setAdmins] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    organization: '',
  });
  const [creating, setCreating] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Chart data - Growth over time
  const growthData = [
    { month: 'Jan', clients: 12, revenue: 350 },
    { month: 'Fev', clients: 19, revenue: 570 },
    { month: 'Mas', clients: 28, revenue: 840 },
    { month: 'Avr', clients: 35, revenue: 1050 },
    { month: 'Me', clients: 47, revenue: 1410 },
    { month: 'Jen', clients: 62, revenue: 1860 },
  ];

  // Platform distribution
  const platformData = [
    { platform: 'Facebook', users: stats.totalCustomers > 0 ? Math.floor(stats.totalCustomers * 0.35) : 25 },
    { platform: 'Instagram', users: stats.totalCustomers > 0 ? Math.floor(stats.totalCustomers * 0.28) : 20 },
    { platform: 'TikTok', users: stats.totalCustomers > 0 ? Math.floor(stats.totalCustomers * 0.22) : 15 },
    { platform: 'WhatsApp', users: stats.totalCustomers > 0 ? Math.floor(stats.totalCustomers * 0.10) : 7 },
    { platform: 'Website', users: stats.totalCustomers > 0 ? Math.floor(stats.totalCustomers * 0.05) : 3 },
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch workspaces count
      const { count: workspacesCount } = await supabase
        .from('workspaces')
        .select('*', { count: 'exact', head: true });

      // Fetch users count (clients only)
      const { count: usersCount } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'client');

      // Fetch content count
      const { count: contentCount } = await supabase
        .from('content_library')
        .select('*', { count: 'exact', head: true });

      // Fetch total leads
      const { count: leadsCount } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true });

      // Fetch admins
      const { data: adminsData } = await supabase
        .from('users')
        .select('id, email, full_name, workspace_id, created_at')
        .eq('role', 'admin')
        .order('created_at', { ascending: false });

      setStats({
        totalCustomers: usersCount || 0,
        totalOrganizations: workspacesCount || 0,
        storesGenerated: contentCount || 0, // Real: total content created
        productsManaged: leadsCount || 0, // Real: total leads captured
      });
      setAdmins(adminsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      // Step 1: Create auth user with temporary password
      const tempPassword = `Admin${Math.random().toString(36).slice(2, 10)}!`;
      
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: formData.email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          full_name: formData.fullName,
        },
      });

      if (authError) {
        alert('Èrè kreyasyon: ' + authError.message);
        return;
      }

      if (!authData.user) {
        alert('Èrè: Pa ka kreye itilizatè');
        return;
      }

      // Step 2: Update user role to 'admin'
      const { error: roleError } = await supabase
        .from('users')
        .update({ role: 'admin' })
        .eq('id', authData.user.id);

      if (roleError) {
        console.error('Error setting admin role:', roleError);
      }

      // Step 3: Send password reset email so admin can set their own password
      await supabase.auth.resetPasswordForEmail(formData.email, {
        redirectTo: `${window.location.origin}/ht/auth/reset-password`,
      });

      alert(`✅ Admin kreye avèk siksè!\n\nEmail: ${formData.email}\nYon email te voye ba yo pou yo mete pwòp modpas yo.`);
      
      setFormData({ fullName: '', email: '', organization: '' });
      await fetchData();
    } catch (error: any) {
      console.error('Error creating admin:', error);
      alert('Èrè kreyasyon: ' + (error.message || 'Unknown error'));
    } finally {
      setCreating(false);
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
      {/* Top KPIs */}
      <section className="grid gap-4 md:grid-cols-4">
        {[
          { label: "Total kliyan", value: stats.totalCustomers.toLocaleString() },
          { label: "Òganizasyon", value: stats.totalOrganizations.toString() },
          { label: "Boutik jenere", value: stats.storesGenerated.toLocaleString() },
          { label: "Pwodwi jere", value: stats.productsManaged.toLocaleString() },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
          >
            <p className="text-[11px] text-slate-400">{kpi.label}</p>
            <p className="mt-2 text-lg font-semibold text-slate-50">
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {/* Admin management */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <h2 className="text-sm font-semibold text-slate-50">
            Kreye nouvo Admin
          </h2>
          <p className="mt-1 text-[11px] text-slate-400">
            Super admin ka kreye kont admin pou òganizasyon yo.
          </p>

          <form onSubmit={handleCreateAdmin} className="mt-4 space-y-3 text-xs">
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">
                Non konplè admin
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20"
                placeholder="Jane Doe"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">
                Imèl admin
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20"
                placeholder="admin@agency.com"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] text-slate-300">
                Non òganizasyon
              </label>
              <input
                type="text"
                value={formData.organization}
                onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20"
                placeholder="Faner Agency"
                required
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="mt-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors"
            >
              {creating ? 'Kreyasyon...' : 'Kreye kont Admin'}
            </button>
          </form>
        </div>

        {/* Admin list */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
          <h2 className="text-sm font-semibold text-slate-50">Lis Admin</h2>
          <p className="mt-1 text-[11px] text-slate-400">
            Kont admin aktif nan sistèm FANER AGENCY la.
          </p>

          <div className="mt-3 space-y-2 text-[11px]">
            {admins.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-400">Pa gen admin ankò</p>
                <p className="text-[10px] text-slate-500 mt-1">
                  Kreye premye admin ou
                </p>
              </div>
            ) : (
              admins.map((a) => (
                <div
                  key={a.email}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2"
                >
                  <div>
                    <p className="text-xs text-slate-100">{a.full_name || 'No name'}</p>
                    <p className="text-[10px] text-slate-400">
                      {a.email}
                    </p>
                  </div>
                  <button className="rounded-lg border border-slate-700 px-2 py-1 text-[10px] text-slate-300 hover:border-emerald-400 hover:text-emerald-300 transition-colors">
                    Jere
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Analytics Charts */}
      <section className="grid gap-4 lg:grid-cols-2">
        {/* Client Growth Chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Kwasans Kliyan
              </h2>
              <p className="text-xs text-slate-400 mt-1">6 dènye mwa</p>
            </div>
            <div className="px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <span className="text-xs font-medium text-emerald-400">+416% growth</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={growthData}>
              <defs>
                <linearGradient id="colorClients" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
              <XAxis dataKey="month" stroke="#94a3b8" style={{ fontSize: '11px' }} />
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
                dataKey="clients" 
                stroke="#10b981" 
                fillOpacity={1} 
                fill="url(#colorClients)" 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Distribution */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-sm font-semibold text-slate-50 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-400" />
                Distribisyon Platfòm
              </h2>
              <p className="text-xs text-slate-400 mt-1">Kliyan pa platfòm</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={platformData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
              <XAxis dataKey="platform" stroke="#94a3b8" style={{ fontSize: '10px' }} />
              <YAxis stroke="#94a3b8" style={{ fontSize: '11px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: '1px solid #334155', 
                  borderRadius: '8px',
                  fontSize: '12px'
                }} 
              />
              <Bar dataKey="users" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* System statistics */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-emerald-500/10 to-slate-900/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Kontni Total</p>
              <p className="text-2xl font-bold text-slate-50 mt-2">{stats.storesGenerated.toLocaleString()}</p>
              <div className="flex items-center gap-1 mt-2 text-xs">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">+{Math.floor(stats.storesGenerated * 0.15)} this week</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <FileText className="w-6 h-6 text-emerald-400" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-blue-500/10 to-slate-900/50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Leads Total</p>
              <p className="text-2xl font-bold text-slate-50 mt-2">{stats.productsManaged.toLocaleString()}</p>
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
              <p className="text-xs text-slate-400">Avg per Client</p>
              <p className="text-2xl font-bold text-slate-50 mt-2">
                {stats.totalCustomers > 0 ? Math.floor(stats.storesGenerated / stats.totalCustomers) : 0}
              </p>
              <div className="flex items-center gap-1 mt-2 text-xs">
                <Target className="w-3 h-3 text-purple-400" />
                <span className="text-purple-400">Content per client</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <Target className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>
      </section>

      {/* System settings */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <h2 className="text-sm font-semibold text-slate-50">
          Paramèt sistèm
        </h2>
        <p className="mt-1 text-[11px] text-slate-400">
          Aktive / dezaktive platfòm yo, mete lang default ak opsyon white-label.
        </p>

        <div className="mt-3 grid gap-4 md:grid-cols-3 text-[11px]">
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="font-semibold text-slate-200">Platfòm</p>
            {["Facebook", "Instagram", "TikTok", "WhatsApp", "Website"].map(
              (p) => (
                <label
                  key={p}
                  className="flex items-center justify-between gap-2 text-slate-300"
                >
                  <span>{p}</span>
                  <input 
                    type="checkbox" 
                    defaultChecked 
                    className="h-3 w-3 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500" 
                  />
                </label>
              )
            )}
          </div>

          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="font-semibold text-slate-200">Lang default</p>
            <select className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-slate-200">
              <option value="HT">HT (Kreyòl)</option>
              <option value="EN">EN (English)</option>
              <option value="ES">ES (Español)</option>
            </select>

            <p className="mt-3 text-[10px] text-slate-400">
              Sa ap aplike sou tout nouvo kont kliyan yo.
            </p>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="font-semibold text-slate-200">Branding</p>
            <label className="text-[11px] text-slate-300 block">Koulè prensipal</label>
            <input
              type="color"
              className="h-8 w-full rounded-lg border border-slate-700 bg-slate-900 cursor-pointer"
              defaultValue="#22c55e"
            />
            <p className="mt-2 text-[10px] text-slate-400">
              Prepare pou vèsyon white-label SaaS ou pral lwe bay lòt ajans.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
