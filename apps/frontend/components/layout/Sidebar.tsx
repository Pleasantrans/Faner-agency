'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useI18n } from '@/app/providers';
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Settings,
  Package,
  FileText,
  Filter,
  BarChart3,
  UserCircle
} from 'lucide-react';
import clsx from 'clsx';

interface SidebarProps {
  isSuperAdmin?: boolean;
  isAdmin?: boolean;
}

export function Sidebar({ isSuperAdmin = false, isAdmin = false }: SidebarProps) {
  const { t, language } = useI18n();
  const pathname = usePathname();

  const superAdminMenu = [
    { href: `/${language.toLowerCase()}/super-admin/dashboard`, icon: LayoutDashboard, label: t('dashboard.superadmin.tabs.overview') },
    { href: `/${language.toLowerCase()}/super-admin/tenants`, icon: Users, label: t('dashboard.superadmin.tabs.tenants') },
    { href: `/${language.toLowerCase()}/super-admin/admins`, icon: Settings, label: 'Admins' },
    { href: `/${language.toLowerCase()}/super-admin/billing`, icon: CreditCard, label: t('dashboard.superadmin.tabs.billing') },
    { href: `/${language.toLowerCase()}/super-admin/settings`, icon: Settings, label: t('dashboard.superadmin.tabs.settings') },
  ];

  const adminMenu = [
    { href: `/${language.toLowerCase()}/admin/dashboard`, icon: LayoutDashboard, label: 'Dashboard' },
    { href: `/${language.toLowerCase()}/admin/my-clients`, icon: Users, label: 'My Clients' },
    { href: `/${language.toLowerCase()}/admin/support`, icon: Settings, label: 'Support' },
    { href: `/${language.toLowerCase()}/admin/reports`, icon: BarChart3, label: 'Reports' },
  ];

  const clientMenu = [
    { href: `/${language.toLowerCase()}/client/dashboard`, icon: LayoutDashboard, label: t('dashboard.client.tabs.overview') },
    { href: `/${language.toLowerCase()}/client/products`, icon: Package, label: t('dashboard.client.tabs.products') },
    { href: `/${language.toLowerCase()}/client/content`, icon: FileText, label: t('dashboard.client.tabs.content') },
    { href: `/${language.toLowerCase()}/client/funnels`, icon: Filter, label: t('dashboard.client.tabs.funnels') },
    { href: `/${language.toLowerCase()}/client/analytics`, icon: BarChart3, label: t('dashboard.client.tabs.analytics') },
    { href: `/${language.toLowerCase()}/client/leads`, icon: UserCircle, label: t('dashboard.client.tabs.leads') },
  ];

  const menu = isSuperAdmin ? superAdminMenu : isAdmin ? adminMenu : clientMenu;

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-screen fixed left-0 top-0 overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-xl font-bold text-white">F</span>
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">FANER</span>
        </div>

        <nav className="space-y-2">
          {menu.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  'flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}

