import DashboardLayout from '../../../components/layout/DashboardLayout';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout userRole="super_admin">{children}</DashboardLayout>;
}

