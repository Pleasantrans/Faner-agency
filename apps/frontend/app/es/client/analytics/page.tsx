'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@shared/db/supabase';
import { useI18n } from '../../../providers';
import { Sidebar } from '../../../../components/layout/Sidebar';
import { Topbar } from '../../../../components/layout/Topbar';
import { TrendingUp, Eye, MousePointerClick } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function AnalyticsPage() {
  const { t } = useI18n();
  const [stats, setStats] = useState({
    totalViews: 0,
    totalClicks: 0,
    conversionRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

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
          loadAnalytics(userData.workspace_id);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      setLoading(false);
    }
  };

  const loadAnalytics = async (wsId: string) => {
    try {
      setStats({
        totalViews: 0,
        totalClicks: 0,
        conversionRate: 0,
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: 'Lun', views: 120, clicks: 45 },
    { name: 'Mar', views: 190, clicks: 78 },
    { name: 'Mié', views: 300, clicks: 120 },
    { name: 'Jue', views: 280, clicks: 95 },
    { name: 'Vie', views: 350, clicks: 140 },
    { name: 'Sáb', views: 420, clicks: 180 },
    { name: 'Dom', views: 380, clicks: 150 },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Topbar />
        <main className="p-8 mt-16">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('dashboard.client.tabs.analytics')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Analizar el rendimiento de tu contenido
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">{t('common.loading')}</div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Vistas Totales</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.totalViews.toLocaleString()}
                      </p>
                    </div>
                    <Eye className="w-12 h-12 text-blue-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Clics Totales</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.totalClicks.toLocaleString()}
                      </p>
                    </div>
                    <MousePointerClick className="w-12 h-12 text-green-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Tasa de Conversión</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.conversionRate.toFixed(1)}%
                      </p>
                    </div>
                    <TrendingUp className="w-12 h-12 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Actividad de la Semana Pasada
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="views" stroke="#3b82f6" name="Vistas" />
                    <Line type="monotone" dataKey="clicks" stroke="#10b981" name="Clics" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

