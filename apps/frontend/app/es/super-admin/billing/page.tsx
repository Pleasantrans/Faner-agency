'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@shared/db/supabase';
import { useI18n } from '../../../providers';
import { Sidebar } from '../../../../components/layout/Sidebar';
import { Topbar } from '../../../../components/layout/Topbar';
import { DollarSign, TrendingUp, Calendar } from 'lucide-react';

export default function BillingPage() {
  const { t } = useI18n();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    mrr: 0,
    activeSubscriptions: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBillingStats();
  }, []);

  const loadBillingStats = async () => {
    try {
      const { data: transactions } = await supabase
        .from('transactions')
        .select('amount, type')
        .eq('type', 'subscription')
        .eq('status', 'completed');

      const totalRevenue = transactions?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0;
      const mrr = totalRevenue;
      const activeSubscriptions = transactions?.length || 0;

      setStats({
        totalRevenue,
        mrr,
        activeSubscriptions,
      });
    } catch (error) {
      console.error('Error loading billing stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar isSuperAdmin />
      <div className="flex-1 ml-64">
        <Topbar />
        <main className="p-8 mt-16">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('dashboard.superadmin.tabs.billing')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Gestionar facturación y suscripciones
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
                      <p className="text-sm text-gray-600 dark:text-gray-400">Ingresos Totales</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        ${stats.totalRevenue.toLocaleString()}
                      </p>
                    </div>
                    <DollarSign className="w-12 h-12 text-green-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">MRR</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        ${stats.mrr.toLocaleString()}
                      </p>
                    </div>
                    <TrendingUp className="w-12 h-12 text-blue-600" />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Suscripciones Activas</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                        {stats.activeSubscriptions}
                      </p>
                    </div>
                    <Calendar className="w-12 h-12 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Transacciones Recientes
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Tabla de transacciones próximamente...
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

