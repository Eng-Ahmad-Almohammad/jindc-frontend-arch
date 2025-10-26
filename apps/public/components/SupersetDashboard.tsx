'use client';

import { useEffect } from 'react';
import { embedDashboard } from '@superset-ui/embedded-sdk';

export default function SupersetDashboard() {
  useEffect(() => {
    embedDashboard({
      id: 'f194f985-e6d4-4b30-a07a-f29f1ebe99aa', // Updated to use embedded_dashboard_id from API
      supersetDomain: process.env.NEXT_PUBLIC_BASE_SUPERSET_API || '',
      mountPoint: document.getElementById('my-superset-container')!,
      fetchGuestToken: async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_BASE_BACKEND_API}/api/v1/dashboards/guest-token/`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                dashboard_id: '01K6AFR0V5PBCXCVBK2NEA1WJ9',
                user_id: '000',
              }),
            }
          );
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const data = await response.json();
          console.log(data);
          return data.token;
        } catch (error) {
          console.error('Failed to fetch guest token:', error);
          throw error;
        }
      },
      dashboardUiConfig: {
        hideTitle: true,
        filters: { expanded: true },
      },
      iframeSandboxExtras: [
        'allow-top-navigation',
        'allow-popups-to-escape-sandbox',
      ],
      referrerPolicy: 'same-origin',
    });
  }, []);

  //   // Additional useEffect to ensure iframe sizing
  useEffect(() => {
    const handleResize = () => {
      const container = document.getElementById('my-superset-container');
      if (container) {
        const iframe = container.querySelector('iframe');
        if (iframe) {
          iframe.style.width = '100%';
          iframe.style.height = '100vh';
          iframe.style.minHeight = '100vh';
        }
      }
    };

    // Set initial size
    setTimeout(handleResize, 1000);

    // Listen for resize events
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      id="my-superset-container"
      className="w-full h-full"
      style={{
        width: '100%',
        height: '100vh',
        minHeight: '100vh',
      }}
    />
  );
}
