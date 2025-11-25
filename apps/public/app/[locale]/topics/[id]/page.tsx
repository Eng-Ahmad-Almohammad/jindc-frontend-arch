'use client';
import { useParams, useRouter } from 'next/navigation';
import { Download } from 'lucide-react';
import KpiCard from '../../../../components/KpiCard';
import EmblaCards from '@jindc/ui/components/slider';
import { useTranslation } from 'react-i18next';
import Card from '@/components/Card';
import { useContentSubtree } from '@/lib/hooks/useContentTree';
import { Skeleton } from '@jindc/ui/components/skeleton';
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
  const { data: topic, isLoading } = useContentSubtree(id);
  const name = language === 'ar' ? topic?.name_ar : topic?.name_en;
  const description =
    language === 'ar' ? topic?.description_ar : topic?.description_en;
  const background = `${apiURL}${topic?.metadata?.banner}`;
  const sections = topic?.sections;
  const kpis = [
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
  ];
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
        {isLoading ? (
          <Skeleton className="w-full h-[349px] rounded-2xl" />
        ) : (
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
        )}
        <div className="flex flex-col gap-8 w-full p-10">
          <div className="flex items-center gap-2 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />
            <span className="text-3xl  font-bold text-brand-steel-blue">
              {t('overview')}
            </span>
          </div>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          ) : (
            <p className="text-brand-steel-blue/80 leading-7 font-arabic">
              {description}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-8 w-full p-10">
          <div className="flex items-center gap-2 h-6">
            <div className="p-[0.20em]  bg-gradient-to-b from-brand-blue to-neutral-aqua rounded-2xl h-full" />{' '}
            <span className="text-3xl  font-bold text-brand-steel-blue">
              {t('kpis')}
            </span>
          </div>
          <div className="flex flex-wrap gap-4 w-full">
            {isLoading ? (
              <div className="flex gap-4 w-full overflow-x-auto">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-32 w-48 flex-shrink-0" />
                ))}
              </div>
            ) : (
              <EmblaCards data={kpis} />
            )}
          </div>
        </div>
        <div className="flex flex-col gap-8 w-full p-10">
          <div className="flex items-center gap-2 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            <span className="text-3xl  font-bold text-brand-steel-blue">
              {t('subTopics')}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {isLoading
              ? Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="group">
                    <div className="p-10 text-center">
                      <Skeleton className="h-6 w-3/4 mx-auto" />
                    </div>
                  </Card>
                ))
              : sections?.map((item) => (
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
        <div className="flex flex-col gap-8 w-full p-10">
          <div className="flex items-center gap-2 h-6 ">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            <span className="text-3xl  font-bold text-brand-steel-blue">
              {t('qa')}
            </span>
          </div>
          <div className="flex items-center gap-2 px-5 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            {isLoading ? (
              <Skeleton className="h-6 w-64" />
            ) : (
              topic?.metadata?.quality_standards_file && (
                <a
                  className="flex items-center gap-2 text-lg font-medium text-black underline cursor-pointer hover:text-brand-blue transition-colors"
                  href={`${apiURL}${topic.metadata.quality_standards_file}`}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-5 h-5" />
                  {(() => {
                    const filePath = topic.metadata.quality_standards_file;
                    // Find the position after "api/v1/files/topics/quality" (handles both "quality_standards" and "quality standards")
                    const prefixPattern =
                      /api\/v1\/files\/topics\/quality[\s_]standards\//;
                    const match = filePath.match(prefixPattern);

                    if (match && match.index !== undefined) {
                      // Get the substring after the prefix
                      const prefixEnd = match.index + match[0].length;
                      const afterPrefix = filePath.substring(prefixEnd);
                      // Find the position of "--" followed by UUID pattern (-- followed by alphanumeric)
                      const dashMatch = afterPrefix.match(/^([^--]+)--/);

                      if (dashMatch && dashMatch[1]) {
                        // Extract the folder name between prefix and --
                        return dashMatch[1].trim();
                      }
                    }

                    // Fallback: return the original path or empty string
                    return filePath;
                  })()}
                </a>
              )
            )}
          </div>
        </div>
        {/* <div className="flex flex-col gap-8 w-full p-10">
          <div className="flex items-center  gap-2 h-6">
            <div className="p-[0.20em] bg-gradient-to-b from-brand-blue to-neutral-aqua  rounded-2xl h-full" />{' '}
            <span className="text-3xl font-bold text-brand-steel-blue">
              {t('calendar')} - {passedItem?.name}
            </span>
          </div>
          <div className="relative max-h-[500px] overflow-y-auto overflow-x-hidden pr-2">
            {/* Vertical timeline line connecting all date blocks */}
        {/* {passedItem?.calendar && passedItem.calendar.length > 0 && (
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
                  <div key={item.id} className="relative flex items-center "> */}
        {/* Date block on right with vertical gradient */}
        {/* <div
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
                    </div> */}
        {/* Connecting circle */}
        {/* <div className="w-5 h-5 border-4 border-blue-300 rounded-full flex-shrink-0 z-10 relative"></div> */}
        {/* Content block on left with horizontal gradient */}
        {/* <div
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
                  </div> */}
        {/* );
              })} */}
        {/* </div> */}
        {/* </div> */}
        {/* </div> */}
      </div>
    </div>
  );
}
