'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { embedDashboard } from '@superset-ui/embedded-sdk';
import { useSupersetEmbedToken } from '../lib/hooks/use-dashboards';
import { SupersetDashboard } from '../lib/types/dashboard';
import { Skeleton } from '@jindc/ui/components/skeleton';
import { AlertCircle } from 'lucide-react';
import { iframeResize } from 'iframe-resizer';

interface DashboardEmbedProps {
  dashboardId: string;
  containerId?: string;
  height?: string;
}

export default function DashboardEmbed({
  dashboardId,
  containerId,
  height = '600px',
}: DashboardEmbedProps) {
  const [isEmbedding, setIsEmbedding] = useState(false);
  const [embedError, setEmbedError] = useState<string | null>(null);
  const finalContainerId = containerId || `superset-dashboard-${dashboardId}`;
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isEmbeddedRef = useRef(false);

  const {
    data: tokenData,
    isLoading: tokenLoading,
    error: tokenError,
    refetch: refetchToken,
  } = useSupersetEmbedToken(dashboardId);

  // Refs to store latest values without causing re-renders
  const tokenDataRef = useRef(tokenData);
  const refetchTokenRef = useRef(refetchToken);

  // Keep refs in sync with latest values
  useEffect(() => {
    tokenDataRef.current = tokenData;
  }, [tokenData]);

  useEffect(() => {
    refetchTokenRef.current = refetchToken;
  }, [refetchToken]);

  // Dynamic token fetcher - always returns a fresh token when SDK requests it
  // Using refs to avoid dependency on tokenData which causes re-renders
  const getFreshToken = useCallback(async (): Promise<string> => {
    const currentTokenData = tokenDataRef.current;
    const currentRefetch = refetchTokenRef.current;

    try {
      // If we have cached token data, check if it's still valid
      if (currentTokenData?.token && currentTokenData.expires_at) {
        try {
          const expirationTime = new Date(
            currentTokenData.expires_at
          ).getTime();
          const now = Date.now();
          const timeUntilExpiration = expirationTime - now;

          // If token is still valid for more than 30 seconds, use it
          if (timeUntilExpiration > 30 * 1000) {
            return currentTokenData.token;
          }
        } catch (parseError) {
          // If parsing fails, proceed to fetch fresh token
          console.warn(
            `Failed to parse token expiration for dashboard ${dashboardId}:`,
            parseError
          );
        }
      }

      // Fetch a fresh token
      if (!currentRefetch) {
        throw new Error('Refetch function not available');
      }
      const result = await currentRefetch();
      if (!result.data?.token) {
        throw new Error('Failed to fetch fresh token: no token in response');
      }
      return result.data.token;
    } catch (error) {
      console.error(
        `Failed to fetch fresh token for dashboard ${dashboardId}:`,
        error
      );
      // Last resort: fallback to cached token if available (even if expired)
      if (currentTokenData?.token) {
        console.warn(
          `Using cached token as fallback for dashboard ${dashboardId}`
        );
        return currentTokenData.token;
      }
      throw error;
    }
  }, [dashboardId]);

  const embedSupersetDashboard = useCallback(async () => {
    const currentTokenData = tokenDataRef.current;
    if (!currentTokenData) return;

    try {
      setIsEmbedding(true);
      setEmbedError(null);

      // Use dashboard_id from token response as embed_uuid
      const embedUuid = currentTokenData.dashboard_id;

      await embedDashboard({
        id: embedUuid,
        supersetDomain: process.env.NEXT_PUBLIC_BASE_SUPERSET_API || '',
        mountPoint: document.getElementById(finalContainerId)!,
        fetchGuestToken: getFreshToken, // ✅ Dynamic token fetching
        dashboardUiConfig: {
          hideTitle: true,
          filters: { expanded: false },
        },
        iframeSandboxExtras: [
          'allow-top-navigation',
          'allow-popups-to-escape-sandbox',
          'allow-same-origin',
          'allow-scripts',
        ],
        referrerPolicy: 'same-origin',
      });
      isEmbeddedRef.current = true;
    } catch (error) {
      console.error(`Failed to embed dashboard ${dashboardId}:`, error);
      setEmbedError('Failed to load dashboard. Please try again.');
      isEmbeddedRef.current = false; // Reset on error so it can retry
    } finally {
      setIsEmbedding(false);
    }
  }, [getFreshToken, finalContainerId, dashboardId]);

  useEffect(() => {
    // Only embed once - prevent re-embedding when token refreshes
    if (tokenData && !isEmbedding && !isEmbeddedRef.current) {
      embedSupersetDashboard();
    }
  }, [tokenData, isEmbedding, embedSupersetDashboard]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isEmbeddedRef.current = false;
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
    };
  }, []);

  // Proactive token refresh - refresh token before it expires
  // This only updates the token in React Query cache, doesn't trigger re-embedding
  useEffect(() => {
    // Clear any existing timeout
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }

    if (!tokenData?.expires_at) {
      return;
    }

    try {
      // Parse expiration time
      const expirationTime = new Date(tokenData.expires_at).getTime();
      const now = Date.now();
      const timeUntilExpiration = expirationTime - now;

      // Refresh buffer: 2 minutes before expiration
      const refreshBuffer = 2 * 60 * 1000; // 2 minutes in milliseconds
      const refreshTime = timeUntilExpiration - refreshBuffer;

      // If token expires soon or already expired, refresh immediately
      if (timeUntilExpiration <= refreshBuffer) {
        console.log(
          `Token for dashboard ${dashboardId} expires soon, refreshing immediately`
        );
        refetchToken();
        return;
      }

      // Set up automatic refresh before expiration
      if (refreshTime > 0) {
        console.log(
          `Scheduling token refresh for dashboard ${dashboardId} in ${Math.round(refreshTime / 1000 / 60)} minutes`
        );
        refreshTimeoutRef.current = setTimeout(() => {
          console.log(
            `Refreshing token for dashboard ${dashboardId} before expiration`
          );
          // This will update tokenDataRef.current via the useEffect above
          // The SDK will use the fresh token via getFreshToken when needed
          refetchToken();
        }, refreshTime);
      }
    } catch (error) {
      console.error(
        `Failed to parse token expiration for dashboard ${dashboardId}:`,
        error
      );
      // If parsing fails, refresh after a conservative time (10 minutes)
      refreshTimeoutRef.current = setTimeout(
        () => {
          refetchToken();
        },
        10 * 60 * 1000
      );
    }

    // Cleanup function
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
        refreshTimeoutRef.current = null;
      }
    };
  }, [tokenData, refetchToken, dashboardId]);

  // Initialize iframe-resizer after dashboard is embedded
  useEffect(() => {
    if (!isEmbeddedRef.current || isEmbedding) return;

    // Wait for iframe to be created by Superset SDK
    const timer = setTimeout(() => {
      const container = document.getElementById(finalContainerId);
      if (!container) return;

      const iframe = container.querySelector('iframe');
      if (!iframe) return;
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      
      try {
        console.log('Trying to initialize iframeResize for', iframe);

        iframeResize(
          {
            log: true, // set true to debug
            checkOrigin: false, // allow dev; set domain in prod
            heightCalculationMethod: 'max', // best for dashboards
          },
          iframe
        );
        console.log(`iframe-resizer initialized for dashboard ${dashboardId}`);
      } catch (error) {
        console.warn(
          `Failed to initialize iframe-resizer for dashboard ${dashboardId}:`,
          error
        );
      }
    }, 1500); // Wait for iframe to be fully created

    return () => {
      clearTimeout(timer);
    };
  }, [isEmbedding, finalContainerId, dashboardId]);
  if (tokenLoading) {
    return (
      <div className="w-full bg-neutral-white/50 rounded-2xl p-6">
        <Skeleton className="w-full" style={{ height }} />
      </div>
    );
  }

  if (tokenError) {
    return (
      <div className="w-full bg-neutral-white/50 rounded-2xl p-6">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle className="h-5 w-5" />
          <p className="text-sm">
            Unable to load this dashboard. Please try refreshing the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-neutral-white/50 rounded-2xl p-6">
      <div className="relative">
        {embedError && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 rounded-lg">
            <div className="text-center p-4">
              <AlertCircle className="mx-auto h-8 w-8 text-red-500 mb-2" />
              <p className="text-red-700 text-sm">{embedError}</p>
            </div>
          </div>
        )}

        <div
          id={finalContainerId}
          className="w-full"
          style={{
            width: '100%',
          }}
        />

        {isEmbedding && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 rounded-lg">
            <div className="text-center">
              <Skeleton className="h-8 w-8 mx-auto mb-2 rounded-full animate-pulse" />
              <p className="text-gray-600 text-sm">Loading dashboard...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
