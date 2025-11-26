'use client';

import { useEffect, useState } from 'react';
import { embedDashboard } from '@superset-ui/embedded-sdk';
import { useSupersetEmbedToken } from '../lib/hooks/use-dashboards';
import { SupersetDashboard } from '../lib/types/dashboard';
import { Card, CardContent } from '@jindc/ui/components/card';
import { Button } from '@jindc/ui/components/button';
import { ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface DashboardViewerProps {
  dashboard: SupersetDashboard;
  onBack: () => void;
}

export default function DashboardViewer({
  dashboard,
  onBack,
}: DashboardViewerProps) {
  console.log('DashboardViewer dashboard:', dashboard);
  const { i18n } = useTranslation('common');
  const language = i18n.language as 'en' | 'ar';
  const [isEmbedding, setIsEmbedding] = useState(false);
  const [embedError, setEmbedError] = useState<string | null>(null);

  const {
    data: tokenData,
    isLoading: tokenLoading,
    error: tokenError,
    refetch: refetchToken,
  } = useSupersetEmbedToken(dashboard.id);

  const embedSupersetDashboard = async () => {
    if (!tokenData) return;

    try {
      setIsEmbedding(true);
      setEmbedError(null);

      // Use dashboard_id from token response as embed_uuid
      const embedUuid = tokenData.dashboard_id;

      await embedDashboard({
        id: embedUuid,
        supersetDomain: process.env.NEXT_PUBLIC_BASE_SUPERSET_API || '',
        mountPoint: document.getElementById('superset-dashboard-container')!,
        fetchGuestToken: async () => {
          return tokenData.token;
        },
        dashboardUiConfig: {
          hideTitle: true,
          filters: { expanded: false },
        },
        iframeSandboxExtras: [
          'allow-top-navigation',
          'allow-popups-to-escape-sandbox',
        ],
        referrerPolicy: 'same-origin',
      });
    } catch (error) {
      console.error('Failed to embed dashboard:', error);
      setEmbedError('Failed to load dashboard. Please try again.');
    } finally {
      setIsEmbedding(false);
    }
  };

  useEffect(() => {
    if (tokenData && !isEmbedding) {
      embedSupersetDashboard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenData]);

  // Additional useEffect to ensure iframe sizing after dashboard is embedded
  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById('superset-dashboard-container');
      if (container) {
        const iframe = container.querySelector('iframe');
        if (iframe) {
          iframe.style.width = '100vw';
          iframe.style.height = '100vh';
          iframe.style.minHeight = '100vh';
        }
      }
    };

    // Set initial size after a short delay to ensure iframe is created
    const timer = setTimeout(handleResize, 1000);

    // Listen for resize events
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [tokenData, isEmbedding]);

  const handleRefresh = () => {
    refetchToken();
  };

  if (tokenLoading) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <RefreshCw className="mx-auto h-8 w-8 animate-spin text-blue-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Loading Dashboard
              </h3>
              <p className="text-gray-500">Preparing your dashboard...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (tokenError) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
              <h3 className="text-lg font-medium text-red-900 mb-2">
                Failed to Load Dashboard
              </h3>
              <p className="text-red-700 mb-4">
                Unable to access the dashboard. Please try again.
              </p>
              <div className="flex gap-2 justify-center">
                <Button onClick={handleRefresh} variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
                <Button onClick={onBack} variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to List
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button onClick={onBack} variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboards
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              {language === 'ar' ? dashboard.name_ar : dashboard.name_en}
            </h1>
            <p className="text-sm text-gray-600">Published Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Dashboard Container */}
      <div className="flex-1 relative">
        {embedError && (
          <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
            <Card className="w-full max-w-md">
              <CardContent className="pt-6">
                <div className="text-center">
                  <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
                  <h3 className="text-lg font-medium text-red-900 mb-2">
                    Dashboard Error
                  </h3>
                  <p className="text-red-700 mb-4">{embedError}</p>
                  <Button onClick={embedSupersetDashboard} className="w-full">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Retry
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div
          id="superset-dashboard-container"
          className="w-screen h-screen"
          style={{
            width: '100vw',
            height: '100vh',
            minHeight: '100vh',
          }}
        />

        {isEmbedding && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
            <div className="text-center">
              <RefreshCw className="mx-auto h-8 w-8 animate-spin text-blue-600 mb-4" />
              <p className="text-gray-600">Loading dashboard...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
