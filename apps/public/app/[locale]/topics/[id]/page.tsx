'use client';
import { useParams } from 'next/navigation';
import {
  Cloud,
  Sprout,
  Settings,
  Network,
  ShoppingCart,
  Truck,
  Download,
  CalendarRange,
} from 'lucide-react';
import KpiCard from '../../../../components/KpiCard';
import EmblaCards from '@jindc/ui/components/slider';
import { useTranslation } from 'react-i18next';
export default function ViewTopicPage() {
  const params = useParams();
  const id = params.id as string;
  const { t } = useTranslation('mainTopics');
  const subData = [
    {
      id: 1,
      name: 'الطقس',
      description: 'بيانات ودراسات حول المناخ والظروف الجوية في المملكة',
      background: 'sky.jpg',
      overview: `يُعدّ الطقس من أبرز الظواهر الطبيعية التي تؤثر بشكل مباشر على حياة الإنسان ونشاطاته اليومية، ولذلك تسعى الحكومات بشكل مستمر إلى تطوير أنظمة الرصد الجوي والتنبؤ المناخي باستخدام أحدث التقنيات العلمية لضمان دقة المعلومات وسرعة إيصالها. وانطلاقًا من هذا الاهتمام، تعمل دائرة الأرصاد الجوية الأردنية على تحديث أدواتها وبرامجها بما يواكب التطور العلمي في هذا المجال، لتزويد الجهات المعنية والجمهور بتقارير دقيقة تسهم في حماية الأرواح والممتلكات، ودعم مجالات التخطيط الزراعي والسياحي والاقتصادي، مما يعكس اهتمام الدولة بالارتقاء بالخدمات المناخية إلى أعلى المستويات لخدمة الوطن والمواطن`,
      kpis: [],
      subTopics: [],
      file: {
        name: 'الطقس',
        link: '/files/weather_data.xlsx',
      },
    },
    {
      id: 2,
      name: 'الزراعه',
      description: 'بيانات ودراسات حول الزراعة والمحاصيل الغذائية في المملكة',
      background: 'sky.jpg',
      overview: `تعتبر التجارة الخارجية اللغة الأكثر وضوحاً التي تعبر عن العلاقات الاقتصادية بين الدول المبنية على أساس المصالح المشتركة ولذلك فإن الحكومات تسعى وبشكل دائم إلى استحداث أساليب علمية متطورة ذات قدرة على الرقي نحو مستقبل مشرف ليبقى شاهدا على مدى اهتمام الإنسان بكل ما هو أفضل ليخدم البشرية بالأسلوب الأفضل والمتميز.
لقد سعت الحكومة الأردنية جاهدة لتطوير الأساليب المتبعة في المؤسسات والدوائر التابعة لها لتحقيق أعلى المنجزات ومنها دائرة الإحصاءات العامة ودائرة الجمارك العامة المرتبطة ارتباطا وثيقا مع قسم التجارة الخارجية في دائرة الإحصاءات العامة حيث تمت مجموعة من الإجراءات الحكومية التي تخدم هذه العملية وتسهل الإجراءات على العاملين والمواطنين وتفيد في عملية التخطيط ودراسة الجدوى الاقتصادية للمشاريع وذلك من خلال توفير قاعدة من البيانات عن أرقام التجارة الخارجية من مستوردات وصادرات ومعاد تصديره حسب الصنف وحسب البلد وجداول إحصائيه أخرى منها ما يتعلق بالترانزيت والتجارة الخارجية الأردنية لعدة سنوات وغيرها، ضمن قواعد ترميز وتدقيق معينة وذلك لتزويد صانعي القرار والباحثين بقاعدة بيانات شاملة على أعلى درجة من الدقة والوضوح.`,
      kpis: [
        <KpiCard
          key="kpi-1"
          icon={<Cloud width={35} height={35} color="black" strokeWidth={2} />}
          label={'1مجموعة المساحة المزروعه'}
          value={'100000'}
        />,

        <KpiCard
          key="kpi-2"
          icon={<Sprout width={35} height={35} color="black" strokeWidth={2} />}
          label={'المساحة المزروعة بمحاصيل حقلية'}
          value={'100000'}
        />,
        <KpiCard
          key="kpi-3"
          icon={
            <Settings width={35} height={35} color="black" strokeWidth={2} />
          }
          label={'المساحة المزروعة بأشجار مثمرة'}
          value={'100000'}
        />,
        <KpiCard
          key="kpi-4"
          icon={
            <Network width={35} height={35} color="black" strokeWidth={2} />
          }
          label={'المساحة المزروعة بأشجار مثمرة'}
          value={'100000'}
        />,
        <KpiCard
          key="kpi-5"
          icon={
            <ShoppingCart
              width={35}
              height={35}
              color="black"
              strokeWidth={2}
            />
          }
          label={'المساحة المزروعة بأشجار مثمرة'}
          value={'100000'}
        />,
        <KpiCard
          key="kpi-6"
          icon={<Truck width={35} height={35} color="black" strokeWidth={2} />}
          label={'2مجموعة  المزروعه'}
          value={'100000'}
        />,
      ],
      subTopics: [
        {
          id: 1,
          name: 'الثروة الحيوانيه ',
        },
        {
          id: 2,
          name: 'الإنتاج الحيواني ',
        },
        {
          id: 3,
          name: 'اسعار زراعية - نباتية',
        },
        {
          id: 4,
          name: 'الميزانية الغذائية',
        },
        {
          id: 5,
          name: 'الاستراتيجية الزراعية',
        },
        {
          id: 6,
          name: 'اسعار زراعية - نباتية',
        },
      ],
      calendar: [
        {
          id: 1,
          date: '2025-10-15',
          description: 'الرقم القياسي لأسعار الجملة لشهر سبتمبر 2025',
        },
        {
          id: 2,
          date: '2025-10-15',
          description: 'متوسطات أسعار السلع والخدمات لشهر سبتمبر 2025',
        },
        {
          id: 3,
          date: '2025-10-16',
          description: 'تقرير التجارة الخارجية الشهري - سبتمبر 2025',
        },
        {
          id: 4,
          date: '2025-10-17',
          description: 'بيانات الصادرات والواردات حسب الدولة',
        },
        {
          id: 5,
          date: '2025-10-18',
          description: 'مؤشرات التجارة الخارجية - تحديث شهري',
        },
        {
          id: 6,
          date: '2025-10-19',
          description: 'الميزان التجاري للربع الثالث 2025',
        },
      ],
      file: {
        name: 'معايير الجودة الدولية',
        link: '/files/weather_data.xlsx',
      },
    },

    {
      id: 3,
      name: 'الصناعه',
      description: 'بيانات ودراسات حول الصناعة والإنتاج في المملكة',
      background: 'sky.jpg',
      overview: `تُعتبر الصناعة الركيزة الأساسية في بناء الاقتصاد الوطني، ومؤشرًا رئيسيًا على تطور المجتمعات وازدهارها. وانطلاقًا من أهمية هذا القطاع، عملت الحكومة الأردنية على تبني أساليب علمية وتقنية متقدمة لتطوير بيئة العمل الصناعي وتشجيع الاستثمار المحلي والأجنبي. وقد تم وضع استراتيجيات تهدف إلى رفع كفاءة الإنتاج وتحسين جودة المنتجات الوطنية وتعزيز قدرتها التنافسية في الأسواق العالمية، إضافة إلى دعم الابتكار وتبني التقنيات الحديثة. إن هذا الاهتمام يعكس سعي الدولة إلى بناء قطاع صناعي متطور يسهم في تحقيق التنمية المستدامة وخلق فرص عمل جديدة تخدم الاقتصاد الوطني.`,
      kpis: [],
      subTopics: [],
      file: {},
    },
    {
      id: 4,
      name: ' الدولي الاقتصاد',

      description: 'بيانات ودراسات حول الاقتصاد والمالية في المملكة',
      background: 'sky.jpg',
      overview: `يُعدّ الاقتصاد محور التنمية الشاملة ومؤشرًا على قوة الدولة واستقرارها، لذا تسعى الحكومة الأردنية بشكل مستمر إلى تطوير السياسات المالية والنقدية بما يتوافق مع المتغيرات العالمية ويخدم المصلحة الوطنية. ومن خلال التعاون بين مختلف المؤسسات الاقتصادية، يتم العمل على تعزيز بيئة الاستثمار وتحسين البنية التحتية الاقتصادية وتوسيع قاعدة الإنتاج الوطني. كما تم تطوير الأنظمة الإحصائية لتوفير بيانات دقيقة تساعد صُنّاع القرار والباحثين في رسم الخطط المستقبلية. إن هذه الجهود تعكس مدى وعي الدولة بأهمية الاقتصاد القوي في دعم مسيرة التقدم وتحقيق الرفاه للمواطنين.`,
      kpis: [],
      subTopics: [],
      file: {},
    },
    {
      id: 5,
      name: 'النقل',
      description: 'بيانات ودراسات حول النقل والمواصلات في المملكة',
      background: 'sky.jpg',
      overview: `يُعتبر قطاع النقل من أهم القطاعات الحيوية التي تمثل شريان التنمية في أي دولة، إذ يسهم في ربط المدن والمناطق وتسهيل حركة الأفراد والبضائع، مما يعزز النشاط الاقتصادي والاجتماعي. وانطلاقًا من هذه الأهمية، أولت الحكومة الأردنية اهتمامًا خاصًا بتطوير البنية التحتية للنقل بكافة أنواعه البري والجوي والبحري، من خلال مشاريع حديثة تهدف إلى رفع كفاءة الأداء وتحسين السلامة العامة. كما تعمل الجهات المختصة على استخدام التكنولوجيا الذكية في إدارة حركة النقل لضمان انسيابية الخدمات وتقليل زمن التنقل، في إطار رؤية وطنية تسعى إلى بناء منظومة نقل متكاملة تواكب تطلعات المستقبل.`,
      kpis: [],
      subTopics: [],
      file: {},
    },
  ];
  const passedItem = subData.find((item) => item.id === parseInt(id));
  return (
    <div className="min-h-screen w-[90%] py-15 mx-auto">
      <div className="flex flex-col gap-4 w-full bg-white">
        <div
          className="flex flex-col gap-4 bg-white items-start justify-ceter w-full  pt-15 px-15 md:min-h-[349px] rounded-2xl  mx-auto"
          style={{
            backgroundImage: `url(/${passedItem?.background})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <span className="text-7xl font-medium text-white drop-shadow-sm w-[90%] bg-gray-500/50 p-7 rounded-2xl">
            {passedItem?.name}
          </span>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center gap-2 h-6">
            <div
              className="p-[0.20em]   rounded-2xl h-full"
              style={{
                background: 'linear-gradient(180deg, #4F46E5 10%, #3B82F6 90%)',
              }}
            />
            <span className="text-3xl  font-bold text-brand-steel">
              {t('overview')}
            </span>
          </div>
          <p className="text-brand-steel/80 leading-7 font-arabic">
            {passedItem?.overview}
          </p>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center gap-2 h-6">
            <div
              className="p-[0.20em]   rounded-2xl h-full"
              style={{
                background: 'linear-gradient(180deg, #4F46E5 10%, #3B82F6 90%)',
              }}
            />{' '}
            <span className="text-3xl  font-bold text-brand-steel">
              {t('kpis')}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 w-full">
            <EmblaCards data={passedItem?.kpis || []} />
          </div>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center gap-2 h-6">
            <div
              className="p-[0.20em]   rounded-2xl h-full"
              style={{
                background: 'linear-gradient(180deg, #4F46E5 10%, #3B82F6 90%)',
              }}
            />{' '}
            <span className="text-3xl  font-bold text-brand-steel">
              {t('subTopics')}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {passedItem?.subTopics?.map((item) => (
              <div
                key={item.id}
                className=" group bg-white rounded-2xl border border-black/45 p-4 flex items-center justify-center h-32 hover:bg-gray-100 hover:border-2 hover:border-black transition-all duration-300 cursor-pointer"
              >
                <span className="text-xl font-medium text-black group-hover:underline">
                  {item.name}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center gap-2 h-6 ">
            <div
              className="p-[0.20em]   rounded-2xl h-full"
              style={{
                background: 'linear-gradient(180deg, #4F46E5 10%, #3B82F6 90%)',
              }}
            />{' '}
            <span className="text-3xl  font-bold text-brand-steel">
              {t('qa')}
            </span>
          </div>
          <div className="flex items-center gap-2 px-5 h-6">
            <div
              className="p-[0.20em]   rounded-2xl h-full"
              style={{
                background: 'linear-gradient(180deg, #4F46E5 10%, #3B82F6 90%)',
              }}
            />{' '}
            <span className="text-lg  font-medium text-black underline">
              {passedItem?.file?.name}
            </span>
            <Download
              onClick={() => {
                if (passedItem?.file) {
                  const link = document.createElement('a');
                  link.href = passedItem.file.link as string;
                  link.download = `${passedItem.name}_data.xlsx`;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }
              }}
              className="w-6 h-6 cursor-pointer text-black"
            />
          </div>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center  gap-2 h-6">
            <div
              className="p-[0.20em]   rounded-2xl h-full"
              style={{
                background: 'linear-gradient(180deg, #4F46E5 10%, #3B82F6 90%)',
              }}
            />{' '}
            <span className="text-3xl font-bold text-brand-steel">
              {t('calendar')} - {passedItem?.name}
            </span>
          </div>
          <div className="relative max-h-[500px] overflow-y-auto overflow-x-hidden pr-2">
            {/* Vertical timeline line connecting all date blocks */}
            {passedItem?.calendar && passedItem.calendar.length > 0 && (
              <div className="absolute right-[50px] top-0 bottom-0 w-0.5 bg-blue-300"></div>
            )}

            <div className="flex flex-col gap-4">
              {passedItem?.calendar?.map((item) => {
                const dateObj = new Date(item.date);
                const day = dateObj.getDate();
                const monthNames = [
                  'يناير',
                  'فبراير',
                  'مارس',
                  'أبريل',
                  'مايو',
                  'يونيو',
                  'يوليو',
                  'أغسطس',
                  'سبتمبر',
                  'أكتوبر',
                  'نوفمبر',
                  'ديسمبر',
                ];
                const month = monthNames[dateObj.getMonth()];
                const year = dateObj.getFullYear();

                return (
                  <div key={item.id} className="relative flex items-center ">
                    {/* Date block on right with vertical gradient */}
                    <div
                      className="flex flex-col items-center justify-center px-3 py-3 rounded-3xl shadow-md min-w-[85px] min-h-[85px]"
                      style={{
                        background:
                          'linear-gradient(90deg, #52c6f9 10%, #91b0f4 90%)',
                      }}
                    >
                      <span className="text-md font-bold text-white  text-center font-english">
                        {day}
                      </span>
                      <span className="text-sm font-light text-white leading-tight text-center">
                        {month}
                      </span>
                      <span className="text-sm font-light text-white leading-tight text-center font-english">
                        {year}
                      </span>
                    </div>
                    {/* Connecting circle */}
                    <div className="w-5 h-5 border-4 border-blue-300 rounded-full flex-shrink-0 z-10 relative"></div>
                    {/* Content block on left with horizontal gradient */}
                    <div
                      className="flex-1 flex items-center gap-4 p-6 backdrop-blur-[12px] rounded-2xl shadow-md"
                      style={{
                        background:
                          'linear-gradient(90deg, #52c6f9 10%, #91b0f4 90%)',
                      }}
                    >
                      <CalendarRange className="w-8 h-8 text-white flex-shrink-0" />
                      <span className="text-md font-medium text-white  flex-1 text-start">
                        {item.description}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
