'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import * as Highcharts from 'highcharts';
import 'highcharts/highcharts-3d'; //
// HighchartsReact ديناميكي بدون SSR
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
  }>;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [options, setOptions] = useState<any>(null);

  useEffect(() => {
    setOptions({
      chart: {
        type: 'pie',
        backgroundColor: 'transparent',
        options3d: {
          enabled: true,
          alpha: 35,
          beta: 0,
          depth: 45,
          viewDistance: 25,
        },
      },
      title: {
        text: '',
      },
      subtitle: {
        text: '',
      },
      plotOptions: {
        pie: {
          innerSize: 100,
          depth: 57,

          dataLabels: {
            enabled: true,
            useHTML: true, // ضروري لتفعيل HTML
            style: {
              fontFamily: 'Gotham',
              fontSize: '12px',

              color: '#1e40af',
            },
            format: `
    <div style="text-align:center; font-size:12px;">
      <span>{point.name}</span>
      <div style="border-top:1px solid #ccc; 0;"></div>
      <span style="font-size:12px;">{point.y}%</span>
      </div>
      <span>{point.value}</span>
    </div>
  `,
            distance: 15, // بعد اللابل عن القطعة
          },
        },
      },
      series: [
        {
          type: 'pie',
          name: 'Medals',
          data: data,
          size: '100%', // حجم الدائرة داخل الرسم
        },
      ],
      credits: { enabled: false },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!options)
    return <div className="p-8 text-center text-white">Loading chart...</div>;

  return (
    <div className="w-full max-w-xl mx-auto ">
      <div className="transform scale-x-125">
        {' '}
        {/* لجعل الدونات بيضاوية */}
        <HighchartsReact highcharts={Highcharts} options={options} />
      </div>
    </div>
  );
}
