'use client';

import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@jindc/ui/components/dialog';
import { Button } from '@jindc/ui/components/button';

interface MetadataDialogProps {
  datasetName: string;
  datasetNameAr?: string;
  description?: string;
  language?: 'en' | 'ar';
  onDownloadPdf?: () => void;
  trigger: React.ReactNode;
}

export default function MetadataDialog({
  datasetName,
  datasetNameAr,
  description,
  language = 'en',
  onDownloadPdf,
  trigger,
}: MetadataDialogProps) {
  const { t, i18n } = useTranslation('sections');
  const currentLanguage = language || (i18n.language as 'en' | 'ar');
  const displayName =
    currentLanguage === 'ar' && datasetNameAr ? datasetNameAr : datasetName;
  console.log(description);
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="min-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <DialogHeader className="flex flex-row h-[3rem] justify-between border-b border-neutral-border-grey">
          <DialogTitle className="text-2xl font-bold text-brand-steel-blue">
            {t('displayMetadata')}
          </DialogTitle>
          <DialogClose className="flex items-start justify-center cursor-pointer">
            <X className="h-6 w-6" />
          </DialogClose>
        </DialogHeader>
        <div className="flex flex-col gap-6 mt-4">
          {/* Specified Table Section */}
          <div className="border-2 border-gray-200 dark:border-border-primary dark:bg-background dark:shadow-drop-shadow rounded-lg p-4 bg-gray-50">
            <p className="text-sm font-medium text-gray-600 mb-2">
              {t('specifiedTable')}
            </p>
            <p className="text-base text-brand-steel-blue dark:text-neutral-white font-medium">
              {displayName}
            </p>
          </div>

          {/* Descriptive Data Section */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xl font-bold text-brand-steel-blue dark:text-neutral-white">
              {t('metadata')}
            </h3>
            <DialogDescription className="text-base text-gray-700 dark:text-neutral-white/50 leading-relaxed flex flex-col">
              <div className="max-h-[40vh] overflow-y-auto">
                <p>
                  <br />
                  المقدمة
                  <br /> تنفذ دائرة الإحصاءآت العامة مسح قوة العمل على أربعة
                  جولات خلال العام ويغطي هذا المسح حوالي 16500 ألف أسرة بالمتوسط
                  موزعة على جميع محافظات المملكة ، حيث أنه يم إختيار الأسر وفق
                  أسس علمية بأسلوب تصميم العينات الطبقية العنقودية متعددة
                  المراحل. وفي هذا المسح تعتمد الجداول المنشورة على نشر البيانات
                  التي تم جمعها ميدانيا ومن ثم معالجتها وتجهيزها مكتبيا، ومن
                  أبرز المؤشرات التي يمكن إستخراجها من هذا المسح وطريقة القياس
                  لكل مؤشر: معدل البطالة،معدل النشاط الاقتصادي المنقح،نسبة
                  المشتغلين من مجموع قوة العمل،نسبة المتعطلين لمدة سنة
                  فأكثر،نسبة النساء من مجموع المشتغلين،نسبة النساء من مجموع
                  المتعطلين،نسبة حملة المؤهلات الجامعية من مجموع المتعطلين،معدل
                  البطالة بين حملة البكالوريوس فأعلى،نسبة المشتغلين في القطاع
                  الحكومي،نسبة المشتغلين في القطاع الخاص،نسبة المشتغلين في
                  القطاع أخرى،معدل المشاركة الاقتصادية الخام،معدل المشاركة
                  الاقتصادية للفئة العمرية 15-4 معدل البطالة للشباب،نسبة
                  المتعطلين الشباب إلى إجمالي المتعطلين،نسبة المشتغلين في القطاع
                  غير الرسمي إلى إجمالي،المشتغلين،معدل المشاركة الاقتصادية الخام
                  للإناث،معدل المشاركة الاقتصادية الخام للذكور،نسبة الأمية،نسبة
                  الأمية بين الذكور 15 سنة فأكثر،نسبة الأمية بين الإناث 15 سنة
                  فأكثر،نسبة الأمية حسب المحافظات
                  <br />
                  معلومات الاتصال <br />
                  مديرية المسوح الأسرية والسكانية .
                  <br />
                  معلومات الاتصال للوحدة التنظيمية
                  <br />
                  قسم قوة العمل
                  <br />
                  العرض الإحصائي <br />
                  يتضمن هذا المسح بيانات مفصلة عن الخصائص المختلفة للأفراد بشكل
                  عام، وعن الخصائص الديموغرافية والاجتماعية والاقتصادية للأفراد
                  النشيطين اقتصاديا (المشتغلون والمتعطلون) ، وخصائص الافراد غير
                  النشيطين اقتصاديا.الحصول على بيانات مفصلة عن الخصائص المختلفة
                  للسكان والقوى البشرية بصورة عامة، وعن السكان النشيطين اقتصاديا
                  (قوة العمل) والخصائص المتعلقة بهم. وبالإضافة إلى ما يوفره هذا
                  المسح من بيانات يتم كذلك ربط المتغيرات والخصائص الديموغرافية
                  والاجتماعية والاقتصادية المختلفة ببعضها البعض بما يمكن من رسم
                  سياسات تتعلق بالعمالة والبطالة. ومن خلال البيانات التي سيتم
                  جمعها يمكن قياس ما يلي: 1. معرفة الخصائص الديموغرافية،
                  والاجتماعية، والاقتصادية المختلفة للسكان، والقوى البشرية، بما
                  في ذلك معدلات المساهمة في النشاط الاقتصادي، حسب عدد من
                  المتغيرات المختلفة. 2. التعرف على التركيب المهني والنشاط
                  الاقتصادي للأفراد المشتغلين، وكذلك الحالة العملية لهم. 3.
                  التعرف على الأسباب التي دعت المشتغلين إلى الرغبة في عمل جديد
                  او إضافي. 4. قياس معدلات البطالة حسب الخصائص المختلفة لهم
                  والتغيرات التي تطرأ على ذلك بالاضافة الى قياس حجم العمالة
                  المحبطة. 5. التعرف على أهم الأساليب والطرق التي يتبعها المتعطل
                  بهدف الحصول على فرصة عمل او وظيفة، بالإضافة إلى قياس فترات
                  التعطل لهؤلاء المتعطلين. 6. التعرف على التغيرات التي تطرأ على
                  هذه المتغيرات خلال السنوات. 7. قياس معدلات قوة العمل المحتملة.
                  8. قياس معدلات قوة العمل الناقصة المرتبطة بالوقت. وسوف تكون
                  نتائج المسح خلال الربع ممثلة للاردنيين وغير الاردنيين. أما
                  التقرير السنوي والذي يمثل الاربع أرباع سوف يكون تمثيله حسب
                  الجنسية، وبالتالي سيشمل السوريين وغيرهم.
                </p>
              </div>
            </DialogDescription>
          </div>
        </div>

        {/* Action Buttons */}
        <DialogFooter className="flex-row !justify-between gap-4 mt-6 pt-4 border-t border-gray-200">
          <Button
            variant="default"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => {
              if (onDownloadPdf) {
                onDownloadPdf();
              } else {
                console.log('Download PDF');
              }
            }}
          >
            {t('downloadPdf')}
          </Button>
          <DialogClose asChild>
            <Button
              variant="destructive"
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {t('end')}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
