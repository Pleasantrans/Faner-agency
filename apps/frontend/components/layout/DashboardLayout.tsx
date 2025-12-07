'use client';

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { createBrowserClient } from '@supabase/ssr';
import { useState } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { LanguageSwitcher } from '../language/LanguageSwitcher';

interface DashboardLayoutProps {
  children: React.ReactNode;
  userRole: 'super_admin' | 'admin' | 'client';
}

export default function DashboardLayout({ children, userRole }: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const [loggingOut, setLoggingOut] = useState(false);
  const { t, language } = useTranslation();

  const handleLogout = async () => {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push(`/${language}/auth/login`);
  };

  const isActive = (path: string) => pathname.includes(path);

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="hidden w-60 flex-col border-r border-slate-800 bg-slate-950/90 p-4 md:flex">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-400 to-cyan-500 text-lg font-black">
            F
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-semibold uppercase tracking-wide">
              FANER AGENCY
            </span>
            <span className="text-[10px] text-slate-400">
              Marketing AI Platform
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 text-xs">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Dashboards
          </p>
          
          {userRole === 'super_admin' && (
            <>
              <Link
                href={`/${language}/super-admin/dashboard`}
                className={`block rounded-lg px-3 py-2 transition-colors ${
                  isActive('/super-admin/dashboard')
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-emerald-300'
                }`}
              >
                {t('nav.dashboard')}
              </Link>
              <Link
                href={`/${language}/super-admin/admins`}
                className={`block rounded-lg px-3 py-2 transition-colors ${
                  isActive('/super-admin/admins')
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-emerald-300'
                }`}
              >
                {t('nav.admins') || 'Admins'}
              </Link>
              <Link
                href={`/${language}/super-admin/tenants`}
                className={`block rounded-lg px-3 py-2 transition-colors ${
                  isActive('/super-admin/tenants')
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-emerald-300'
                }`}
              >
                Workspaces
              </Link>
            </>
          )}

          {userRole === 'admin' && (
            <>
              <Link
                href={`/${language}/admin/dashboard`}
                className={`block rounded-lg px-3 py-2 transition-colors ${
                  isActive('/admin/dashboard')
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-emerald-300'
                }`}
              >
                {t('nav.dashboard')}
              </Link>
              <Link
                href={`/${language}/admin/my-clients`}
                className={`block rounded-lg px-3 py-2 transition-colors ${
                  isActive('/admin/my-clients')
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-emerald-300'
                }`}
              >
                {t('nav.clients') || 'Clients'}
              </Link>
            </>
          )}

          {userRole === 'client' && (
            <>
              <Link
                href={`/${language}/client/dashboard`}
                className={`block rounded-lg px-3 py-2 transition-colors ${
                  isActive('/client/dashboard')
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-emerald-300'
                }`}
              >
                {t('nav.dashboard')}
              </Link>
              <Link
                href={`/${language}/client/products`}
                className={`block rounded-lg px-3 py-2 transition-colors ${
                  isActive('/client/products')
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-emerald-300'
                }`}
              >
                {t('nav.products')}
              </Link>
              <Link
                href={`/${language}/client/content`}
                className={`block rounded-lg px-3 py-2 transition-colors ${
                  isActive('/client/content')
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-emerald-300'
                }`}
              >
                {t('nav.content')}
              </Link>
              <Link
                href={`/${language}/client/funnels`}
                className={`block rounded-lg px-3 py-2 transition-colors ${
                  isActive('/client/funnels')
                    ? 'bg-emerald-500/10 text-emerald-300'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-emerald-300'
                }`}
              >
                {t('nav.funnels')}
              </Link>
            </>
          )}

          <div className="mt-6 border-t border-slate-800 pt-4">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Shortcuts
            </p>
            <Link
              href={`/${language}`}
              className="block rounded-lg px-3 py-2 text-slate-400 hover:bg-slate-900 hover:text-emerald-300 transition-colors"
            >
              {t('nav.backToHome') || 'Back to Home'}
            </Link>
          </div>
        </nav>

        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-[10px] text-slate-400">
          <p className="font-semibold text-slate-200">
            AI Status: <span className="text-emerald-400">Online</span>
          </p>
          <p className="mt-1">
            FANER AGENCY AI ap analize tandans yo pou kreye kontni optimal.
          </p>
        </div>
      </aside>

      {/* Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 py-3">
          <div>
            <h1 className="text-sm font-semibold text-slate-50">
              FANER AGENCY Dashboard
            </h1>
            <p className="text-[11px] text-slate-400">
              {userRole === 'super_admin' && 'Super Admin, Admin & Client views in one system.'}
              {userRole === 'admin' && 'Jere kliyan ou yo ak aktivite yo.'}
              {userRole === 'client' && 'Jere biznis ou ak marketing ou.'}
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-300">
            <LanguageSwitcher />
            <button 
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-lg border border-slate-700 px-3 py-1 hover:border-emerald-400 hover:text-emerald-300 transition-colors disabled:opacity-50"
            >
              {loggingOut ? t('common.loading') : t('common.logout')}
            </button>
          </div>
        </header>

        <main className="flex-1 bg-slate-950 px-4 py-4">{children}</main>
      </div>
    </div>
  );
}

