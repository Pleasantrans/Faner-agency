'use client';

import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { exportToCSV } from '../../../../lib/export/csv';
import { 
  Users, 
  Search,
  Filter,
  Download,
  Eye,
  Mail,
  Phone,
  MapPin,
  Calendar,
  TrendingUp,
  Loader2,
  Plus
} from 'lucide-react';

type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';

interface Lead {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  source: string;
  status: LeadStatus;
  score: number;
  created_at: string;
  notes?: string;
}

const statusConfig = {
  new: { label: 'Nouvo', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  contacted: { label: 'Kontakte', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
  qualified: { label: 'Kalifye', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  converted: { label: 'Konvèti', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  lost: { label: 'Pèdi', color: 'bg-red-500/10 text-red-400 border-red-500/20' },
};

export default function LeadsPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'all'>('all');
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  const stats = {
    total: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    converted: leads.filter(l => l.status === 'converted').length,
    conversionRate: leads.length > 0 ? Math.round((leads.filter(l => l.status === 'converted').length / leads.length) * 100) : 0,
  };

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    filterLeads();
  }, [leads, searchQuery, statusFilter]);

  const loadUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: userData } = await supabase
        .from('users')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (userData?.workspace_id) {
        setWorkspaceId(userData.workspace_id);
        loadLeads(userData.workspace_id);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      setLoading(false);
    }
  };

  const loadLeads = async (wsId: string) => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('workspace_id', wsId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // If no leads, generate mock data
      if (!data || data.length === 0) {
        const mockLeads = generateMockLeads();
        setLeads(mockLeads);
      } else {
        setLeads(data);
      }
    } catch (error) {
      console.error('Error loading leads:', error);
      // Fallback to mock data
      setLeads(generateMockLeads());
    } finally {
      setLoading(false);
    }
  };

  const generateMockLeads = (): Lead[] => {
    const names = ['Jean Baptiste', 'Marie Claire', 'Pierre Louis', 'Sophie Duval', 'Marc Antoine'];
    const sources = ['Facebook', 'Instagram', 'TikTok', 'Website', 'WhatsApp'];
    const statuses: LeadStatus[] = ['new', 'contacted', 'qualified', 'converted', 'lost'];

    return Array.from({ length: 12 }, (_, i) => ({
      id: `lead-${i}`,
      full_name: names[i % names.length] + ' ' + (i + 1),
      email: `lead${i + 1}@email.com`,
      phone: `+509 ${Math.floor(Math.random() * 9000) + 1000} ${Math.floor(Math.random() * 9000) + 1000}`,
      source: sources[i % sources.length],
      status: statuses[i % statuses.length],
      score: Math.floor(Math.random() * 40) + 60,
      created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Enterese nan pwodwi nou yo',
    }));
  };

  const filterLeads = () => {
    let filtered = [...leads];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(l => l.status === statusFilter);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(l => 
        l.full_name.toLowerCase().includes(query) ||
        l.email.toLowerCase().includes(query) ||
        l.source.toLowerCase().includes(query)
      );
    }

    setFilteredLeads(filtered);
  };

  const handleExport = () => {
    exportToCSV(filteredLeads, 'leads-export');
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
          <Users className="w-6 h-6 text-purple-400" />
          Jestyon Leads
        </h1>
        <p className="text-sm text-slate-400 mt-1">Swiv ak jere tout leads ou yo</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Total Leads</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{stats.total}</p>
            </div>
            <Users className="w-8 h-8 text-purple-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Nouvo Leads</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{stats.new}</p>
            </div>
            <Plus className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Konvèti</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{stats.converted}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-emerald-400" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Conversion Rate</p>
              <p className="text-2xl font-bold text-slate-50 mt-1">{stats.conversionRate}%</p>
            </div>
            <TrendingUp className="w-8 h-8 text-yellow-400" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 mb-6">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Chèche pa non, email..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-10 pr-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-purple-400 focus:ring focus:ring-purple-500/20"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-purple-400 focus:ring focus:ring-purple-500/20"
            >
              <option value="all">Tout Status</option>
              {Object.entries(statusConfig).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              onClick={handleExport}
              className="w-full rounded-lg bg-emerald-500/10 text-emerald-400 px-4 py-2 text-sm font-medium hover:bg-emerald-500/20 border border-emerald-500/20 transition-colors flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>

          <div className="md:col-span-2">
            <button className="w-full rounded-lg bg-blue-500 text-white px-4 py-2 text-sm font-medium hover:bg-blue-400 transition-colors flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" />
              Add Lead
            </button>
          </div>
        </div>
      </div>

      {/* Leads List */}
      {filteredLeads.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center">
          <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-slate-50 mb-2">Pa gen lead</h2>
          <p className="text-sm text-slate-400">Kòmanse kaptire leads pou w wè yo isit la</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLeads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 hover:border-purple-500/30 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-sm font-semibold text-slate-50">{lead.full_name}</h3>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium border ${statusConfig[lead.status].color}`}>
                      {statusConfig[lead.status].label}
                    </span>
                    <span className="text-xs text-slate-500">
                      Score: <span className="text-emerald-400 font-medium">{lead.score}</span>/100
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {lead.email}
                    </span>
                    {lead.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {lead.phone}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {lead.source}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(lead.created_at).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-purple-400 hover:bg-slate-700 transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-blue-400 hover:bg-slate-700 transition-colors">
                    <Mail className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
