'use client';
import DashboardEmbed from '@/components/DashboardEmbed';

export default function DashboardPage({
  params,
}: {
  params: {
    locale: string;
    id: string;
    sectionId: string;
    dashboardsId: string;
    sectionName: string;
    topicName: string;
  };
}) {
  const { dashboardsId, sectionId } = params;
  console.log('sectionName', sectionId);
  console.log('dashboardsId', dashboardsId);
  return (
    <div className="min-h-screen">
      <DashboardEmbed dashboardId={dashboardsId} />
    </div>
  );
}
