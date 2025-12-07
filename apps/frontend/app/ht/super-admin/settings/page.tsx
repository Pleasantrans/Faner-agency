'use client';

import { useI18n } from '../../../providers';
import { Sidebar } from '../../../../components/layout/Sidebar';
import { Topbar } from '../../../../components/layout/Topbar';
import { Settings as SettingsIcon, Save } from 'lucide-react';
import { useState } from 'react';

export default function SettingsPage() {
  const { t } = useI18n();
  const [settings, setSettings] = useState({
    appName: 'FANER AGENCY',
    defaultLanguage: 'HT',
    maintenanceMode: false,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    // TODO: Save settings to database
    setTimeout(() => {
      setSaving(false);
      alert('Anviwònman sove!');
    }, 1000);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar isSuperAdmin />
      <div className="flex-1 ml-64">
        <Topbar />
        <main className="p-8 mt-16">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {t('dashboard.superadmin.tabs.settings')}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Konfigire sistèm nan
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Non Aplikasyon
              </label>
              <input
                type="text"
                value={settings.appName}
                onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Lang Default
              </label>
              <select
                value={settings.defaultLanguage}
                onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white"
              >
                <option value="HT">Kreyòl Ayisyen</option>
                <option value="EN">English</option>
                <option value="ES">Español</option>
              </select>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="maintenance"
                checked={settings.maintenanceMode}
                onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <label htmlFor="maintenance" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Mòd Mantenans
              </label>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg flex items-center space-x-2 disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                <span>{saving ? 'Ap sove...' : 'Sove'}</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

