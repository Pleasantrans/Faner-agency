'use client';

import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { 
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  BarChart3,
  Users,
  TrendingUp,
  Loader2
} from 'lucide-react';

interface Funnel {
  id: string;
  name: string;
  type: 'lead_capture' | 'sales' | 'webinar' | 'survey';
  status: 'active' | 'draft' | 'paused';
  views: number;
  conversions: number;
  conversionRate: number;
  created_at: string;
}

const funnelTypes = {
  lead_capture: { label: 'Lead Capture', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  sales: { label: 'Sales', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  webinar: { label: 'Webinar', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  survey: { label: 'Survey', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
};

const statusConfig = {
  active: { label: 'Aktif', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  draft: { label: 'Draft', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  paused: { label: 'Pòz', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
};

export default function FunnelsPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [loading, setLoading] = useState(true);
  const [funnels, setFunnels] = useState<Funnel[]>([]);

  useEffect(() => {
    loadFunnels();
  }, []);

  const loadFunnels = async () => {
    // For now, use mock data
    const mockFunnels: Funnel[] = [
      {
        id: '1',
        name: 'Lead Magnet - Free eBook',
        type: 'lead_capture',
        status: 'active',
        views: 1284,
        conversions: 342,
        conversionRate: 26.6,
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        name: 'Product Launch Funnel',
        type: 'sales',
        status: 'active',
        views: 856,
        conversions: 127,
        conversionRate: 14.8,
        created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '3',
        name: 'Webinar Registration',
        type: 'webinar',
        status: 'draft',
        views: 0,
        conversions: 0,
        conversionRate: 0,
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    setFunnels(mockFunnels);
    setLoading(false);
  };

  const stats = {
    totalFunnels: funnels.length,
    activeFunnels: funnels.filter(f => f.status === 'active').length,
    totalViews: funnels.reduce((sum, f) => sum + f.views, 0),
    totalConversions: funnels.reduce((sum, f) => sum + f.conversions, 0),
    avgConversionRate: funnels.length > 0
      ? Math.round(funnels.reduce((sum, f) => sum + f.conversionRate, 0) / funnels.length * 10) / 10
      : 0,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50 flex items-center gap-2">
          <Filter className="w-6 h-6 text-emerald-400" />
          Funnels
        </h1>
        <p className="text-sm text-slate-400 mt-1">Kreye ak jere funnels pou konvèti vizitè</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-5 mb-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Total Funnels</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{stats.totalFunnels}</p>
            </div>
            <Filter className="w-8 h-8 text-purple-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Aktif</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{stats.activeFunnels}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-emerald-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Total Views</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{stats.totalViews.toLocaleString()}</p>
            </div>
            <Eye className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Conversions</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{stats.totalConversions}</p>
            </div>
            <Users className="w-8 h-8 text-emerald-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Avg Conv. Rate</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{stats.avgConversionRate}%</p>
            </div>
            <BarChart3 className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
      </div>

      {/* Create Button */}
      <div className="mb-6">
        <button className="rounded-lg bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition-colors flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Kreye Nouvo Funnel
        </button>
      </div>

      {/* Funnels List */}
      <div className="space-y-4">
        {funnels.map((funnel) => (
          <div
            key={funnel.id}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 hover:border-emerald-500/30 transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-slate-50">{funnel.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium border ${funnelTypes[funnel.type].color}`}>
                    {funnelTypes[funnel.type].label}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium border ${statusConfig[funnel.status].color}`}>
                    {statusConfig[funnel.status].label}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Kreye: {new Date(funnel.created_at).toLocaleDateString('fr-FR')}
                </p>
              </div>

              <div className="flex gap-2">
                <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-blue-400 hover:bg-slate-700 transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-emerald-400 hover:bg-slate-700 transition-colors">
                  <Edit className="w-4 h-4" />
                </button>
                <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <p className="text-xs text-slate-400">Views</p>
                <p className="text-xl font-bold text-blue-400 mt-1">{funnel.views.toLocaleString()}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <p className="text-xs text-slate-400">Conversions</p>
                <p className="text-xl font-bold text-emerald-400 mt-1">{funnel.conversions}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                <p className="text-xs text-slate-400">Conversion Rate</p>
                <p className="text-xl font-bold text-yellow-400 mt-1">{funnel.conversionRate}%</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
