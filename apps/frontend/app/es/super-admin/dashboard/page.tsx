'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@shared/db/supabase';
import { useI18n } from '../../../providers';
import { Sidebar } from '../../../../components/layout/Sidebar';
import { Topbar } from '../../../../components/layout/Topbar';
import { Users, DollarSign, FileText, Filter } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function SuperAdminDashboard() {
  const { t } = useI18n();
  const [stats, setStats] = useState({
    totalClients: 0,
    mrr: 0,
    postsToday: 0,
    activeFunnels: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { count: workspaceCount } = await supabase
        .from('workspaces')
        .select('*', { count: 'exact', head: true });

      const { data: transactions } = await supabase
        .from('transactions')
        .select('amount')
        .eq('type', 'subscription')
        .eq('status', 'completed');

      const mrr = transactions?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0;

      const today = new Date().toISOString().split('T')[0];
      const { count: postsCount } = await supabase
        .from('content_library')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      const { count: funnelsCount } = await supabase
        .from('funnels')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      setStats({
        totalClients: workspaceCount || 0,
        mrr,
        postsToday: postsCount || 0,
        activeFunnels: funnelsCount || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: 'Ene', clients: 10, posts: 120 },
    { name: 'Feb', clients: 15, posts: 180 },
    { name: 'Mar', clients: 20, posts: 250 },
    { name: 'Abr', clients: 25, posts: 320 },
    { name: 'May', clients: 30, posts: 400 },
    { name: 'Jun', clients: 35, posts: 480 },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar isSuperAdmin />
      <div className="flex-1 ml-64">
        <Topbar />
        <main className="p-8 mt-16">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('dashboard.superadmin.title')}
            </h1>
          </div>

          {loading ? (
            <div className="text-center py-12">{t('common.loading')}</div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.superadmin.stats.totalClients')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.totalClients}
                      </p>
                    </div>
                    <Users className="w-12 h-12 text-primary-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.superadmin.stats.mrr')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        ${stats.mrr.toLocaleString()}
                      </p>
                    </div>
                    <DollarSign className="w-12 h-12 text-green-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.superadmin.stats.postsToday')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.postsToday}
                      </p>
                    </div>
                    <FileText className="w-12 h-12 text-blue-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.superadmin.stats.activeFunnels')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.activeFunnels}
                      </p>
                    </div>
                    <Filter className="w-12 h-12 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Crecimiento de Clientes
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="clients" stroke="#8b5cf6" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Actividad de Contenido
                  </h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="posts" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

