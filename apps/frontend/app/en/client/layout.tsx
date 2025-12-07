import DashboardLayout from '../../../../components/layout/DashboardLayout';

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout userRole="client">{children}</DashboardLayout>;
}

