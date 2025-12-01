'use client';
import DashboardViewer from '@/components/DashboardViewer';
import { useRouter } from 'next/navigation';

export default function DashboardPage({
  params,
}: {
  params: {
    locale: string;
    id: string;
    sectionId: string;
    dashboardsId: string;
  };
}) {
  const { dashboardsId } = params;
  console.log('dashboardsId', dashboardsId);
  const router = useRouter();
  return (
    <div className="max-w-[90%]">
      <DashboardViewer
        dashboardId={dashboardsId}
        onBack={() => router.back()}
      />
    </div>
  );
}
