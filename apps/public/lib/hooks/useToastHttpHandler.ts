'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import React from 'react';
import AlertToast from '@jindc/ui/components/Toast';
import { useTranslation } from 'react-i18next';

export type HttpErrorPayload = {
  status?: number;
  error?: Record<string, unknown> | null;
};

type FormErrorSetter = (errors: Record<string, { _errors: string[] }>) => void;

interface HandleResponseOptions {
  // Optional custom handlers for specific statuses
  on401RedirectToLogout?: boolean; // default true
  on403TitleKey?: string; // i18n key
  on403MessageKey?: string; // i18n key
  on400FieldMap?: {
    english_name?: { existsKey: string };
    arabic_name?: { existsKey: string };
    service_id?: { notExistsKey: string };
  };
  setFormErrors?: FormErrorSetter;
  // Success handling
  on200TitleKey?: string; // i18n key
  on200MessageKey?: string; // i18n key
  on200?: () => void; // side-effects (e.g., reset forms)
}

export function useToastHttpHandler() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const dir: 'rtl' | 'ltr' = i18n.language === 'ar' ? 'rtl' : 'ltr';

  function showToast(
    type: 'success' | 'error' | 'warning' | 'info' | 'normal',
    title: string,
    message: string
  ) {
    toast.custom((tdata) =>
      React.createElement(AlertToast, {
        type,
        title,
        message,
        dir,
        onDismiss: () => toast.dismiss(tdata.id),
      })
    );
  }

  function handleResponseLike(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    response: { status?: number; error?: any } | Response | HttpErrorPayload,
    opts: HandleResponseOptions = {}
  ) {
    const status =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      typeof (response as any)?.status === 'number'
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (response as any).status
        : undefined;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payloadError = (response as any)?.error as HttpErrorPayload['error'];

    if (status === 401) {
      if (opts.on401RedirectToLogout !== false) router.push('/logout');
      return;
    }

    if (status === 403) {
      const title = opts.on403TitleKey
        ? t(opts.on403TitleKey)
        : t('errors.noPermissionTitle', { defaultValue: 'Access denied' });
      const message = opts.on403MessageKey
        ? t(opts.on403MessageKey)
        : t('errors.noPermissionMessage', {
            defaultValue: "You don't have permission to perform this action.",
          });
      showToast('error', title, message);
      return;
    }

    if (status === 400) {
      if (opts.setFormErrors && opts.on400FieldMap) {
        const fieldMap = opts.on400FieldMap;
        const formErrors: Record<string, { _errors: string[] }> = {};

        const englishExists =
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (payloadError as any)?.english_name?.[0]?.includes?.('exists');
        if (englishExists && fieldMap.english_name?.existsKey) {
          formErrors['nameEn'] = {
            _errors: [t(fieldMap.english_name.existsKey)],
          };
        }

        const arabicExists =
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (payloadError as any)?.arabic_name?.[0]?.includes?.('exists');
        if (arabicExists && fieldMap.arabic_name?.existsKey) {
          formErrors['nameAr'] = {
            _errors: [t(fieldMap.arabic_name.existsKey)],
          };
        }

        const serviceNotExists =
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (payloadError as any)?.service_id?.[0]?.includes?.('does not exist');
        if (serviceNotExists && fieldMap.service_id?.notExistsKey) {
          formErrors['isActive'] = {
            _errors: [t(fieldMap.service_id.notExistsKey)],
          };
        }

        if (Object.keys(formErrors).length > 0) {
          opts.setFormErrors(formErrors);
          return;
        }
      }

      // Fallback generic 400
      showToast(
        'error',
        t('errors.validationTitle', { defaultValue: 'Validation Error' }),
        t('errors.validationMessage', {
          defaultValue: 'Please check your input and try again.',
        })
      );
      return;
    }

    if (status === 200) {
      const title = opts.on200TitleKey
        ? t(opts.on200TitleKey)
        : t('success.operationTitle', { defaultValue: 'Success' });
      const message = opts.on200MessageKey
        ? t(opts.on200MessageKey)
        : t('success.operationMessage', {
            defaultValue: 'Operation completed successfully.',
          });
      showToast('success', title, message);
      if (opts.on200) opts.on200();
      return;
    }

    // Unknown / other statuses
    showToast(
      'error',
      t('errors.somethingWentWrongTitle', {
        defaultValue: 'Something went wrong',
      }),
      t('errors.somethingWentWrongMessage', {
        defaultValue: 'Please try again later.',
      })
    );
  }

  function handleException(e: unknown) {
    const message =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      typeof (e as any)?.message === 'string' ? (e as any).message : undefined;
    if (message && (message.includes('fetch') || message.includes('Network'))) {
      showToast(
        'error',
        t('errors.networkTitle', { defaultValue: 'Network Error' }),
        t('errors.networkMessage', {
          defaultValue:
            'Unable to connect to the server. Check your internet connection.',
        })
      );
      return;
    }

    showToast(
      'error',
      t('errors.somethingWentWrongTitle', {
        defaultValue: 'Something went wrong',
      }),
      t('errors.somethingWentWrongMessage', {
        defaultValue: 'Please try again later.',
      })
    );
  }

  return {
    handleResponseLike,
    handleException,
    showToast,
  };
}
