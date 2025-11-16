'use client';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

export default function TrendChart() {
  const options = {
    chart: {
      type: 'areaspline',
      //   backgroundColor: {
      //     linearGradient: [0, 0, 0, 400],
      //     stops: [
      //       [0, 'rgba(241,245,255,0.8)'],
      //       [1, 'rgba(250,250,255,1)'],
      //     ],
      //   },
      backgroundColor: 'transparent',
      height: 280,
      spacing: [10, 0, 10, 0],
      marginLeft: 0, // 👈 أزل الهامش الأيسر كليًا
    },
    title: { text: '' },
    credits: { enabled: false }, // إخفاء Highcharts.com
    xAxis: {
      categories: [
        'يناير',
        'فبراير',
        'مارس',
        'أبريل',
        'مايو',
        'يونيو',
        'يوليو',
      ],
      labels: {
        style: { color: 'var(--color-brand-steel-blue)', fontSize: '13px' },
        y: 20,
      },
      tickLength: 0,
      lineWidth: 0,
      startOnTick: true,
      endOnTick: true,
    },
    yAxis: {
      title: { text: '' },
      gridLineWidth: 0,
      lineWidth: 0, // 👈 يخفي خط المحور العمودي
      labels: {
        align: 'left',
        x: 5, // 👈 قرب الأرقام بدون ترك فراغ
        style: { color: 'var(--color-brand-steel-blue)', fontSize: '13px' },
        formatter: function (this: any) {
          return this.value === 0 ? '0' : this.value / 1000 + 'K';
        },
      },
      tickAmount: 4,
      min: 0,
      maxPadding: 0,
      startOnTick: true,
      endOnTick: true,
    },
    plotOptions: {
      series: {
        clip: false,
        fillOpacity: 0,
        states: { hover: { enabled: true } },
        animation: {
          duration: 2000,
          easing: 'easeOutBounce',
        },
      },
      areaspline: {
        fillColor: {
          //   linearGradient: [0, 0, 0, 300],
          stops: [
            [0, 'rgba(0,0,0,0.07)'],
            [1, 'rgba(0,0,0,0)'],
          ],
        },
        lineColor: 'var(--color-neutral-aqua)',
        lineWidth: 2,
        marker: { enabled: false },
      },
      spline: {
        marker: { enabled: false },
        dashStyle: 'ShortDash',
        lineColor: 'var(--color-neutral-light-blue)',
      },
    },
    series: [
      {
        name: 'البيانات الحالية',
        data: [5000, 8000, 12000, 21000, 26000, 23000, 28000],
        type: 'areaspline',
        fillOpacity: 0,
        color: 'var(--color-neutral-aqua)',
      },
      {
        name: 'البيانات السابقة',
        data: [4000, 7000, 9000, 16000, 23000, 21000, 25000],
        type: 'spline',
        color: 'var(--color-neutral-light-blue)',
        dashStyle: 'ShortDash',
        lineWidth: 1.5,
        fillOpacity: 0,
      },
    ],
  };

  return (
    <div className="w-full overflow-hidden">
      <HighchartsReact highcharts={Highcharts} options={options} />
    </div>
  );
}
