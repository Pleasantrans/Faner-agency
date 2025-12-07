'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@shared/db/supabase';
import { useI18n } from '../../../providers';
import { Sidebar } from '../../../../components/layout/Sidebar';
import { Topbar } from '../../../../components/layout/Topbar';
import { Filter, Plus, ExternalLink } from 'lucide-react';

export default function FunnelsPage() {
  const { t } = useI18n();
  const [funnels, setFunnels] = useState<any[]>([]);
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
          loadFunnels(userData.workspace_id);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      setLoading(false);
    }
  };

  const loadFunnels = async (wsId: string) => {
    try {
      const { data, error } = await supabase
        .from('funnels')
        .select('*')
        .eq('workspace_id', wsId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFunnels(data || []);
    } catch (error) {
      console.error('Error loading funnels:', error);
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
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {t('funnels.title')}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Gestionar tus embudos y páginas de destino
              </p>
            </div>
            <button className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>{t('funnels.create')}</span>
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">{t('common.loading')}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {funnels.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <Filter className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    No hay embudos aún. Haz clic en "Crear Embudo" para comenzar.
                  </p>
                </div>
              ) : (
                funnels.map((funnel) => (
                  <div
                    key={funnel.id}
                    className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 hover:shadow-lg transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {funnel.name}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          funnel.status === 'active'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                        }`}
                      >
                        {funnel.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      Idioma: {funnel.language}
                    </p>
                    {funnel.conversion_goal && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        Objetivo: {funnel.conversion_goal}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(funnel.created_at).toLocaleDateString()}
                      </span>
                      <button className="text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center space-x-1">
                        <span className="text-sm">Ver</span>
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

