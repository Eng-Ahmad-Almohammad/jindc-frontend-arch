'use client';

import dynamic from 'next/dynamic';
import { useEffect,  useState } from 'react';
import * as Highcharts from 'highcharts';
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
    import('highcharts/highcharts-3d');

    setOptions({
      chart: {
        type: 'pie',
        backgroundColor: 'transparent',
        options3d: {
          enabled: true,
          alpha: 50,
          beta: 0,
          depth: 55,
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
          innerSize: 140,
          depth: 57,

          dataLabels: {
            enabled: true,
            useHTML: true,
            style: {
              fontFamily: 'Gotham',
              fontSize: '16px',
              color: '#1e40af',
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
          data: data.map((item) => ({
            name: item.name,
            y: item.y,
            color: item.color,
            value: item.value,
          })),
          size: '65%', // حجم الدائرة داخل الرسم
          center: ['50%', '50%'],
        },
      ],
      credits: { enabled: false },
    });
  }, [data]);

  if (!options)
    return <div className="p-8 text-center text-white">Loading chart...</div>;

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-full h-full">
        <HighchartsReact highcharts={Highcharts} options={options} />
      </div>
    </div>
  );
}
