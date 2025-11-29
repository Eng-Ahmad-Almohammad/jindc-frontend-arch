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

  const defaultDescription =
    currentLanguage === 'ar'
      ? 'تلعب التجارة الخارجية دوراً مهماً في العلاقات الاقتصادية بين الدول. تسعى الحكومة الأردنية إلى تطوير الأساليب العلمية وتحقيق التقدم في هذا المجال. تقوم دائرة الإحصاءات العامة والجمارك بتوفير بيانات التجارة الخارجية (الواردات، الصادرات، إعادة التصدير حسب النوع والبلد) وجداول إحصائية أخرى متعلقة بالعبور والتجارة الخارجية الأردنية. يتميز هذا العمل بدقته ووضوحه لصانعي القرار والباحثين. تُعَدُّ التجارة الخارجية اللغة الأكثر وضوحاً التي تعبِّر عن العلاقات الاقتصادية بين الدول المبنية على أساس المصالح المشتركة، ولذلك فإن الحكومات تسعى وبشكل دائم إلى استحداث أساليب علمية متطورة ذات قدرة على الرقي نحو مستقبلٍ مشرف ليبقى شاهداً على مدى اهتمام الإنسان بكل ما هو أفضل ليخدم الأسلوب البشرية بالأسلوب الأفضل والمتميز.لقد سعت الحكومة الأردنية جاهدة لتطوير الأساليب المتبعة في المؤسسات والدوائر التابعة لها لتحقيق أعلى المنجزات، ومنها دائرة الإحصاءات العامة ودائرة الجمارك العامة المرتبطة ارتباطاً وثيقاً مع قسم التجارة الخارجية في دائرة الإحصاءات العامة، حيث تمت مجموعة من الإجراءات الحكومية التي تخدم هذه العملية وتسهل الإجراءات على العاملين والمواطنين وتفيد في عملية التخطيط ودراسة الجدوى الاقتصادية للمشاريع، وذلك من خلال توفير قاعدة من البيانات عن أرقام التجارة الخارجية من مستوردات وصادرات ومعاد تصدير حسب الصنف وحسب البلد وجداول إحصائية أخرى منها ما يتعلق بالترانزيت والتجارة الخارجية الأردنية لعدة سنوات وغيرها، ضمن قواعد ترميز دقيقة وتدقيق معينة وذلك لتزويد صانعي القرار والباحثين بقاعدة بيانات شاملة على أعلى درجة من الدقة والوضوح.'
      : 'Foreign trade plays an important role in economic relations between countries. The Jordanian government seeks to develop scientific methods and achieve progress in this field. The Department of Statistics and Customs provides foreign trade data (imports, exports, re-exports by type and country) and other statistical tables related to transit and Jordanian foreign trade. This work is characterized by its accuracy and clarity for decision-makers and researchers.';

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="min-w-4xl min-h-[90vh] overflow-y-auto"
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
            <DialogDescription className="text-base text-gray-700 dark:text-neutral-white/50 leading-relaxed">
              <p>{description || defaultDescription}</p>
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
