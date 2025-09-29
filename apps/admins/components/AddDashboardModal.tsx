'use client';

import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@jindc/ui/components/button';
import { Input } from '@jindc/ui/components/input';
import { Textarea } from '@jindc/ui/components/textarea';
import { Switch } from '@jindc/ui/components/switch';
import { useTranslation } from 'react-i18next';

// 1️⃣ تعريف schema باستخدام Zod
const dashboardSchema = z.object({
  name: z.string().min(1, 'this field is required'),
  link: z.string().min(1, 'this field is required').url('invalid link'),
  description: z.string().optional(),
  active: z.boolean(),
});

type DashboardFormValues = z.infer<typeof dashboardSchema>;

type DashboardData = {
  name?: string;
  link?: string;
  description?: string;
  active?: boolean;
};

export function AddDashboardModal({ data }: { data?: DashboardData }) {
  const { t } = useTranslation('common');

  // 2️⃣ إعداد useForm مع zodResolver
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<DashboardFormValues>({
    resolver: zodResolver(dashboardSchema),
    defaultValues: {
      name: data?.name || '',
      link: data?.link || '',
      description: data?.description || '',
      active: data?.active || false,
    },
  });

  // 3️⃣ دالة الإرسال
  const onSubmit = (formData: DashboardFormValues) => {
    console.log('Form Data:', formData);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {/* اسم */}
      <div className="flex flex-col gap-2">
        <label htmlFor="name">
          Name <span className="text-red-500">*</span>
        </label>
        <Input {...register('name')} placeholder="Enter Name" />
        {errors.name && (
          <p className="text-red-500 text-sm">{errors.name.message}</p>
        )}
      </div>

      {/* رابط */}
      <div className="flex flex-col gap-2">
        <label htmlFor="link">
          Link <span className="text-red-500">*</span>
        </label>
        <Input {...register('link')} placeholder="Enter Link" />
        {errors.link && (
          <p className="text-red-500 text-sm">{errors.link.message}</p>
        )}
      </div>

      {/* وصف */}
      <div className="flex flex-col gap-2">
        <label htmlFor="description">Description</label>
        <Controller
          control={control}
          name="description"
          render={({ field }) => (
            <Textarea {...field} placeholder="Enter Description" />
          )}
        />
        {errors.description && (
          <p className="text-red-500 text-sm">{errors.description.message}</p>
        )}
      </div>

      {/* تفعيل */}
      <div className="flex items-center gap-2">
        <label>Active</label>
        <Controller
          control={control}
          name="active"
          render={({ field }) => (
            <Switch checked={!!field.value} onCheckedChange={field.onChange} />
          )}
        />
      </div>

      {/* زر إرسال */}
      <Button type="submit" className="w-full mt-4">
        {t('Submit')}
      </Button>
    </form>
  );
}
