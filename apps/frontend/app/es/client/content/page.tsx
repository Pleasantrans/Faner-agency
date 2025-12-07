'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@shared/db/supabase';
import { useI18n } from '../../../providers';
import { Sidebar } from '../../../../components/layout/Sidebar';
import { Topbar } from '../../../../components/layout/Topbar';
import { FileText, Sparkles, Filter } from 'lucide-react';

export default function ContentPage() {
  const { t } = useI18n();
  const [content, setContent] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [filter, setFilter] = useState<string>('all');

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
          loadContent(userData.workspace_id);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      setLoading(false);
    }
  };

  const loadContent = async (wsId: string) => {
    try {
      let query = supabase
        .from('content_library')
        .select('*')
        .eq('workspace_id', wsId)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('content_type', filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setContent(data || []);
    } catch (error) {
      console.error('Error loading content:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (workspaceId) {
      loadContent(workspaceId);
    }
  }, [filter, workspaceId]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const response = await fetch('/api/content-ai/generate-30-days', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          themes: ['Marketing', 'Ventas'],
          platforms: ['tiktok', 'x'],
          language: 'ES',
        }),
      });

      if (response.ok) {
        await loadContent(workspaceId!);
      }
    } catch (error) {
      console.error('Error generating content:', error);
    } finally {
      setGenerating(false);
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
                {t('content.title')}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Gestionar todo tu contenido
              </p>
            </div>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg flex items-center space-x-2 disabled:opacity-50"
            >
              <Sparkles className="w-5 h-5" />
              <span>{generating ? 'Generando...' : t('content.generate.button')}</span>
            </button>
          </div>

          <div className="mb-6 flex items-center space-x-4">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 dark:text-white"
            >
              <option value="all">Todos</option>
              <option value="post">Posts</option>
              <option value="script">Guiones</option>
              <option value="carousel">Carruseles</option>
              <option value="email">Correos</option>
            </select>
          </div>

          {loading ? (
            <div className="text-center py-12">{t('common.loading')}</div>
          ) : (
            <div className="space-y-4">
              {content.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No hay contenido aún. Haz clic en "Generar Contenido de 30 Días" para comenzar.
                  </p>
                </div>
              ) : (
                content.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-gray-800 rounded-lg shadow p-6"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {item.title}
                      </h3>
                      <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                        {item.content_type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                      {item.body}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                      <div className="flex space-x-2">
                        {item.tags?.map((tag: string) => (
                          <span key={tag} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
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

