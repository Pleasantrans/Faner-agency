'use client';

import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { ThemeToggle } from '../../../../components/theme/ThemeToggle';
import { 
  Bell, 
  Key, 
  CreditCard, 
  Globe, 
  Shield,
  Save,
  Loader2,
  CheckCircle
} from 'lucide-react';

export default function SettingsPage() {
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      contentGenerated: true,
      productFound: true,
      leadCaptured: true,
    },
    language: 'HT',
    timezone: 'America/Port-au-Prince',
  });

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      // Save to localStorage for now (can be DB later)
      localStorage.setItem('user_settings', JSON.stringify(settings));
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      alert('✅ Paramèt anrejistre!');
    } catch (error) {
      alert('❌ Èrè pandan anrejistreman');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    // Load settings from localStorage
    const saved = localStorage.getItem('user_settings');
    if (saved) {
      setSettings(JSON.parse(saved));
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-50">Paramèt</h1>
          <p className="text-sm text-slate-400 mt-1">Jere preferans kont ou ak workspace ou</p>
        </div>

        <div className="space-y-6">
          {/* Appearance */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-semibold text-slate-50">Aparans</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-200">Theme</p>
                  <p className="text-xs text-slate-400 mt-0.5">Chwazi yon theme pou platform nan</p>
                </div>
                <ThemeToggle />
              </div>

              <div className="border-t border-slate-800 pt-4">
                <label className="block text-sm font-medium text-slate-200 mb-2">Lang / Language</label>
                <select
                  value={settings.language}
                  onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                  className="w-full max-w-xs rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring focus:ring-emerald-500/20"
                >
                  <option value="HT">🇭🇹 Kreyòl Ayisyen</option>
                  <option value="EN">🇺🇸 English</option>
                  <option value="ES">🇪🇸 Español</option>
                </select>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Bell className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-semibold text-slate-50">Notifikasyon</h2>
            </div>

            <div className="space-y-3">
              {Object.entries({
                email: 'Notifikasyon pa email',
                push: 'Notifikasyon push (browser)',
                contentGenerated: 'Lè kontni jenere',
                productFound: 'Lè pwodwi trending dekouvri',
                leadCaptured: 'Lè lead nouvo kaptire',
              }).map(([key, label]) => (
                <label key={key} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                  <span className="text-sm text-slate-300">{label}</span>
                  <input
                    type="checkbox"
                    checked={settings.notifications[key as keyof typeof settings.notifications]}
                    onChange={(e) => setSettings({
                      ...settings,
                      notifications: {
                        ...settings.notifications,
                        [key]: e.target.checked
                      }
                    })}
                    className="w-4 h-4 rounded border-slate-600 text-emerald-500 focus:ring-emerald-500"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* API & Integrations */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Key className="w-5 h-5 text-purple-400" />
              <h2 className="text-lg font-semibold text-slate-50">API & Entegrasyon</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">OpenAI API Key</label>
                <input
                  type="password"
                  placeholder="sk-..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-purple-400 focus:ring focus:ring-purple-500/20"
                />
                <p className="text-xs text-slate-500 mt-1">Pou jenere kontni AI (opsyonèl)</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Workspace API Key</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value="faner_xxxxxxxxxxxxxxxx"
                    readOnly
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-400 cursor-not-allowed"
                  />
                  <button className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-sm">
                    Regenerate
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">API key pou entegrasyon ekstèn</p>
              </div>
            </div>
          </div>

          {/* Billing */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center gap-3 mb-4">
              <CreditCard className="w-5 h-5 text-yellow-400" />
              <h2 className="text-lg font-semibold text-slate-50">Plan & Billing</h2>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-sm font-semibold text-slate-200">Plan Aktif: Starter</p>
                  <p className="text-xs text-slate-400 mt-0.5">$97/month</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-medium border border-emerald-500/20">
                  Active
                </span>
              </div>
              <button className="mt-3 w-full rounded-lg bg-blue-500/10 text-blue-400 px-4 py-2 text-sm font-medium hover:bg-blue-500/20 border border-blue-500/20 transition-colors">
                Upgrade to Pro ($197/month)
              </button>
            </div>
          </div>

          {/* Security */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="w-5 h-5 text-red-400" />
              <h2 className="text-lg font-semibold text-slate-50">Sekirite</h2>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-slate-800">
                <div>
                  <p className="text-sm font-medium text-slate-200">2FA (Two-Factor Authentication)</p>
                  <p className="text-xs text-slate-400 mt-0.5">Pwoteksyon siplemantè pou kont ou</p>
                </div>
                <button className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-medium">
                  Enable
                </button>
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-slate-200">Sesyon Aktif</p>
                  <p className="text-xs text-slate-400 mt-0.5">2 devices konekte</p>
                </div>
                <button className="px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 text-xs font-medium">
                  Revoke All
                </button>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Anrejistreman...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Anrejistre Chanjman
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

