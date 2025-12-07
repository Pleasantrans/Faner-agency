'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@shared/db/supabase';
import { useI18n } from '../../../providers';
import { Sidebar } from '../../../../components/layout/Sidebar';
import { Topbar } from '../../../../components/layout/Topbar';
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
  Users
} from 'lucide-react';

export default function ClientDashboard() {
  const { t } = useI18n();
  const [stats, setStats] = useState({
    postsCreated: 0,
    postsScheduled: 0,
    postsPublished: 0,
    views: 0,
    clicks: 0,
    leads: 0,
    affiliateRevenue: 0,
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
      const { count: createdCount } = await supabase
        .from('content_library')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', wsId);

      const { count: scheduledCount } = await supabase
        .from('posts_scheduled')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', wsId)
        .eq('status', 'scheduled');

      const { count: publishedCount } = await supabase
        .from('posts_scheduled')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', wsId)
        .eq('status', 'published');

      const { count: leadsCount } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .eq('workspace_id', wsId);

      const { data: transactions } = await supabase
        .from('transactions')
        .select('amount')
        .eq('workspace_id', wsId)
        .eq('type', 'affiliate_commission')
        .eq('status', 'completed');

      const revenue = transactions?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0;

      setStats({
        postsCreated: createdCount || 0,
        postsScheduled: scheduledCount || 0,
        postsPublished: publishedCount || 0,
        views: 0,
        clicks: 0,
        leads: leadsCount || 0,
        affiliateRevenue: revenue,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 ml-64">
        <Topbar />
        <main className="p-8 mt-16">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('dashboard.client.title')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {t('dashboard.client.welcome')}
            </p>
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
                        {t('dashboard.client.stats.postsCreated')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.postsCreated}
                      </p>
                    </div>
                    <FileText className="w-12 h-12 text-blue-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.client.stats.postsScheduled')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.postsScheduled}
                      </p>
                    </div>
                    <Calendar className="w-12 h-12 text-yellow-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.client.stats.postsPublished')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.postsPublished}
                      </p>
                    </div>
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.client.stats.leads')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.leads}
                      </p>
                    </div>
                    <Users className="w-12 h-12 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <Link
                  href="/en/client/products"
                  className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <Search className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {t('dashboard.client.actions.launchProductResearch')}
                      </h3>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/en/client/content"
                  className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {t('dashboard.client.actions.generateContent')}
                      </h3>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/en/client/funnels"
                  className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <Filter className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {t('dashboard.client.actions.createFunnel')}
                      </h3>
                    </div>
                  </div>
                </Link>

                <Link
                  href="/en/client/leads"
                  className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                      <UserPlus className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {t('dashboard.client.actions.viewLeads')}
                      </h3>
                    </div>
                  </div>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.client.stats.views')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.views.toLocaleString()}
                      </p>
                    </div>
                    <Eye className="w-8 h-8 text-gray-400" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.client.stats.clicks')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.clicks.toLocaleString()}
                      </p>
                    </div>
                    <MousePointerClick className="w-8 h-8 text-gray-400" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t('dashboard.client.stats.affiliateRevenue')}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        ${stats.affiliateRevenue.toLocaleString()}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-gray-400" />
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

