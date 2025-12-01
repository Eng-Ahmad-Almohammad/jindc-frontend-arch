import {
  Breadcrumb,
  BreadcrumbSeparator,
  BreadcrumbLink,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from '@jindc/ui/components/breadcrumb';
import SearchInput from './SearchInput';
import { useTranslation } from 'react-i18next';
interface HeaderComponentProps {
  title: string;
  pageslist: { name: string | undefined; href: string }[];
  currentPage: string;
}

export default function HeaderComponent({
  title,
  pageslist,
  currentPage,
}: HeaderComponentProps) {
  const { i18n } = useTranslation();
  const language = i18n.language as 'en' | 'ar';
  return (
    <>
      <div className="shadow-lg border-b  dark:bg-none dark:bg-background dark:border-border-primary dark:border-b-2 dark:shadow-drop-shadow rounded-b-xl border-[#DBEAFE]">
        <div className="max-w-7xl h-full  px-5 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col gap-6 items-start justify-between">
            <Breadcrumb>
              <BreadcrumbList>
                {pageslist.map((page) => (
                  <>
                    <BreadcrumbItem key={page.name}>
                      <BreadcrumbLink
                        className="text-brand-steel-blue dark:text-neutral-white"
                        href={page.href}
                      >
                        {page.name}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="text-brand-steel-blue dark:text-neutral-white" />
                  </>
                  //    <BreadcrumbItem>
                  //      <BreadcrumbLink
                  //        className="text-brand-steel-blue dark:text-neutral-white"
                  //        href="/"
                  //      >
                  //        {t('homepage')}
                  //      </BreadcrumbLink>
                  //    </BreadcrumbItem>

                  //    <BreadcrumbSeparator className="text-brand-steel-blue dark:text-neutral-white" />
                  //    <BreadcrumbItem>
                  //      <BreadcrumbPage className="text-brand-steel-blue/80 dark:text-neutral-white/70">
                  //        {governorateName}
                  //      </BreadcrumbPage>
                  //    </BreadcrumbItem>
                ))}
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-brand-steel-blue/80 dark:text-neutral-white/70">
                    {currentPage}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <div className="w-1/2 flex flex-col gap-3">
              <h1 className="text-4xl font-bold ">{title}</h1>
              {/* Search Bar */}

              <div className="relative">
                <SearchInput
                  showIcon={true}
                  showButton={true}
                  ButtonText={language === 'ar' ? 'ابحث' : 'Search'}
                  placeholder={
                    language === 'ar'
                      ? 'يمكنك البحث بكتابة كلمة ذكور، اناث، احصاءات... الخ'
                      : 'You can search by typing words like males, females, statistics... etc'
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
