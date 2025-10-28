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
    response:
      | { status?: number; error?: Record<string, unknown> | null }
      | Response
      | HttpErrorPayload,
    opts: HandleResponseOptions = {}
  ) {
    const respObj = response as Record<string, unknown> | null;
    const status =
      typeof respObj?.status === 'number' ? respObj.status : undefined;
    const payloadError = (respObj?.error ?? null) as HttpErrorPayload['error'];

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

        type ErrorFields = {
          english_name?: unknown[];
          arabic_name?: unknown[];
        };
        const errorObj = (payloadError ?? null) as Partial<ErrorFields> | null;

       

        const arabicExists =
          Array.isArray(errorObj?.arabic_name) &&
          typeof errorObj.arabic_name[0] === 'string' &&
          (errorObj.arabic_name[0] as string).includes('exists');
        if (arabicExists && fieldMap.arabic_name?.existsKey) {
          formErrors['nameAr'] = {
            _errors: [t(fieldMap.arabic_name.existsKey)],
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
    const maybeObj = e as Record<string, unknown> | null;
    const message =
      typeof maybeObj?.message === 'string'
        ? (maybeObj.message as string)
        : undefined;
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
