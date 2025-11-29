'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import * as Highcharts from 'highcharts';
import { useTheme } from 'next-themes';
const HighchartsReact = dynamic(() => import('highcharts-react-official'), {
  ssr: false,
});

export default function Donut3DChart({
  data,
}: {
  data: Array<{
    name: string;
    y: number;
    z: number;
    color: string;
    value: string;
    thickness: number;
  }>;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [options, setOptions] = useState<any>(null);
  const [is3DLoaded, setIs3DLoaded] = useState(false);
  const { theme } = useTheme();
  useEffect(() => {
    // Load the 3D module and wait for it to be ready
    const load3DModule = async () => {
      try {
        // Import the 3D module and wait for it to load
        await import('highcharts/highcharts-3d');

        // Small delay to ensure the module is fully registered with Highcharts
        // This is necessary because the module needs to extend Highcharts internals
        await new Promise((resolve) => setTimeout(resolve, 0));

        setIs3DLoaded(true);
      } catch (error) {
        console.error('Failed to load Highcharts 3D module:', error);
        // Fallback: still set options even if 3D fails to load
        setIs3DLoaded(true);
      }
    };

    load3DModule();
  }, []);

  useEffect(() => {
    // Only set options after 3D module is loaded
    if (!is3DLoaded) return;

    setOptions({
      chart: {
        type: 'pie',
        height: 250,
        backgroundColor: 'transparent',
        options3d: {
          enabled: true,
          alpha: 65,
          beta: 0,
          depth: 55,
          viewDistance: 25,
        },
      },

      title: { text: '' },
      subtitle: { text: '' },
      plotOptions: {
        pie: {
          innerSize: 130,
          depth: 55,

          dataLabels: {
            enabled: true,
            useHTML: true,
            style: {
              fontFamily: 'Gotham',
              fontSize: '16px',
              color: theme === 'dark' ? '#ffffff' : '#1e40af',
            },
            format: `
          <div style="text-align:center;">
            <span>{point.name}</span>
            <div style="border-top:1px solid #ccc; margin:2px 0;"></div>
            <span style="font-size:12px">{point.y}</span>
          </div>
        `,
            distance: 30,
          },
        },
      },
      series: [
        {
          type: 'pie',
          name: 'Medals',
          size: '100%',
          center: ['50%', '50%'],

          data: data.map((item) => ({
            name: item.name,
            y: item.y,
            color: item.color,
            value: item.value,
          })),
        },
      ],
      credits: { enabled: false },
    });
  }, [data, is3DLoaded, theme]);

  if (!options || !is3DLoaded)
    return <div className="p-8 text-center text-white">Loading chart...</div>;

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-full h-full">
        <HighchartsReact highcharts={Highcharts} options={options} />
      </div>
    </div>
  );
}
