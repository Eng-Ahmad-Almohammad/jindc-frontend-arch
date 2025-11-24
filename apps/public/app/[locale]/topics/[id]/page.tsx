'use client';
import { useParams, useRouter } from 'next/navigation';
import { Download, CalendarRange } from 'lucide-react';
import KpiCard from '../../../../components/KpiCard';
import EmblaCards from '@jindc/ui/components/slider';
import { useTranslation } from 'react-i18next';
import Card from '@/components/Card';
import { useContentSubtree } from '@/lib/hooks/useContentTree';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@jindc/ui/components/breadcrumb';
export default function ViewTopicPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { t, i18n } = useTranslation('mainTopics');
  const language = i18n.language as 'en' | 'ar';
  const apiURL = process.env.NEXT_PUBLIC_BASE_BACKEND_API;
  const { data: topic } = useContentSubtree(id);
  const name = language === 'ar' ? topic?.name_ar : topic?.name_en;
  const description =
    language === 'ar' ? topic?.description_ar : topic?.description_en;
  const background = `${apiURL}${topic?.metadata?.banner}`;
  const sections = topic?.sections;
  const subData = [
    {
      id: 2,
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
      id: 1,
      name: 'الزراعه',
      description: 'بيانات ودراسات حول الزراعة والمحاصيل الغذائية في المملكة',
      background: 'sky.jpg',
      overview: `تعتبر التجارة الخارجية اللغة الأكثر وضوحاً التي تعبر عن العلاقات الاقتصادية بين الدول المبنية على أساس المصالح المشتركة ولذلك فإن الحكومات تسعى وبشكل دائم إلى استحداث أساليب علمية متطورة ذات قدرة على الرقي نحو مستقبل مشرف ليبقى شاهدا على مدى اهتمام الإنسان بكل ما هو أفضل ليخدم البشرية بالأسلوب الأفضل والمتميز.
لقد سعت الحكومة الأردنية جاهدة لتطوير الأساليب المتبعة في المؤسسات والدوائر التابعة لها لتحقيق أعلى المنجزات ومنها دائرة الإحصاءات العامة ودائرة الجمارك العامة المرتبطة ارتباطا وثيقا مع قسم التجارة الخارجية في دائرة الإحصاءات العامة حيث تمت مجموعة من الإجراءات الحكومية التي تخدم هذه العملية وتسهل الإجراءات على العاملين والمواطنين وتفيد في عملية التخطيط ودراسة الجدوى الاقتصادية للمشاريع وذلك من خلال توفير قاعدة من البيانات عن أرقام التجارة الخارجية من مستوردات وصادرات ومعاد تصديره حسب الصنف وحسب البلد وجداول إحصائيه أخرى منها ما يتعلق بالترانزيت والتجارة الخارجية الأردنية لعدة سنوات وغيرها، ضمن قواعد ترميز وتدقيق معينة وذلك لتزويد صانعي القرار والباحثين بقاعدة بيانات شاملة على أعلى درجة من الدقة والوضوح.`,
      kpis: [
        <KpiCard
          key="kpi-1"
          selectedIcon={'cloud'}
          label={'1مجموعة المساحة المزروعه'}
          value={'100000'}
        />,

        <KpiCard
          key="kpi-2"
          selectedIcon={'sprout'}
          label={'المساحة المزروعة بمحاصيل حقلية'}
          value={'100000'}
        />,
        <KpiCard
          key="kpi-3"
          selectedIcon={'settings'}
          label={'المساحة المزروعة بأشجار مثمرة'}
          value={'100000'}
        />,
        <KpiCard
          key="kpi-4"
          selectedIcon={'network'}
          label={'المساحة المزروعة بأشجار مثمرة'}
          value={'100000'}
        />,
        <KpiCard
          key="kpi-5"
          selectedIcon={'shopping-cart'}
          label={'المساحة المزروعة بأشجار مثمرة'}
          value={'100000'}
        />,
        <KpiCard
          key="kpi-6"
          selectedIcon={'truck'}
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
      <Breadcrumb className="relative top-[-20px]">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">{t('homepage')}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/topics">{t('mainTopics')}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="flex flex-col gap-4 w-full rounded-t-xl bg-white">
        <div
          className="flex flex-col gap-4 bg-white items-start justify-ceter w-full  pt-15 px-15 md:min-h-[349px] rounded-2xl  mx-auto"
          style={{
            backgroundImage: `url(${background})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <span className="text-7xl font-medium text-white drop-shadow-sm w-[90%] bg-gray-500/50 p-7 rounded-2xl">
            {name}
          </span>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center gap-2 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />
            <span className="text-3xl  font-bold text-brand-steel-blue">
              {t('overview')}
            </span>
          </div>
          <p className="text-brand-steel-blue/80 leading-7 font-arabic">
            {description}
          </p>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center gap-2 h-6">
            <div className="p-[0.20em]  bg-gradient-to-b from-brand-blue to-neutral-aqua rounded-2xl h-full" />{' '}
            <span className="text-3xl  font-bold text-brand-steel-blue">
              {t('kpis')}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 w-full">
            <EmblaCards data={passedItem?.kpis || []} />
          </div>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center gap-2 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            <span className="text-3xl  font-bold text-brand-steel-blue">
              {t('subTopics')}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {sections?.map((item) => (
              <Card
                onClick={() => {
                  router.push(`/topics/${id}/${item.id}`);
                }}
                className=" group hover:border-neutral-aqua "
                key={item.id}
              >
                <div className="  p-10  text-center    transition-all duration-300 cursor-pointer">
                  <span className="text-xl  font-medium text-brand-steel-blue group-hover:underline">
                    {language === 'ar' ? item.name_ar : item.name_en}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center gap-2 h-6 ">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            <span className="text-3xl  font-bold text-brand-steel-blue">
              {t('qa')}
            </span>
          </div>
          <div className="flex items-center gap-2 px-5 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            {topic?.metadata?.quality_standards_file && (
              <a
                className="flex items-center gap-2 text-lg font-medium text-black underline cursor-pointer hover:text-brand-blue transition-colors"
                href={`${apiURL}${topic.metadata.quality_standards_file}`}
                download
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download className="w-5 h-5" />
                {(() => {
                  const fileName = topic.metadata.quality_standards_file;
                  // Split on "1--" if it exists, otherwise split on first dash
                  const splitIndex = fileName.indexOf('1--');
                  if (splitIndex !== -1) {
                    return fileName.substring(0, splitIndex).trim();
                  }
                  // Fallback to first dash
                  const dashIndex = fileName.indexOf('-');
                  return dashIndex !== -1
                    ? fileName.substring(0, dashIndex).trim()
                    : fileName;
                })()}
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-8 w-full p-15">
          <div className="flex items-center  gap-2 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            <span className="text-3xl font-bold text-brand-steel-blue">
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
                      <span className="text-md font-bold text-white  text-center">
                        {day}
                      </span>
                      <span className="text-sm font-light text-white leading-tight text-center">
                        {month}
                      </span>
                      <span className="text-sm font-light text-white leading-tight text-center ">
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
