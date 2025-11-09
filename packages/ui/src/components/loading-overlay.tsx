'use client';

import React from 'react';
import { Spinner } from './spinner';
import { cn } from '../lib/utils';

interface LoadingOverlayProps {
  isLoading: boolean;
  spinnerClassName?: string;
  overlayClassName?: string;
  text?: string;
}

/**
 * LoadingOverlay component that creates a full-screen overlay with a spinner
 * that blocks all user interactions while loading.
 *
 * @param isLoading - Whether to show the loading overlay
 * @param spinnerClassName - Optional custom className for the spinner
 * @param overlayClassName - Optional custom className for the overlay
 * @param text - Optional text to display below the spinner
 */
export function LoadingOverlay({
  isLoading,
  spinnerClassName,
  overlayClassName,
  text,
}: LoadingOverlayProps) {
  if (!isLoading) {
    return null;
  }

  return (
    <div
      className={cn(
        'top-[50%] left-[50%] fixed min-w-full min-h-full -translate-x-1/2 -translate-y-1/2 bg-white/30 backdrop-blur-sm flex flex-col items-center justify-center z-[9999] ',
        overlayClassName
      )}
      style={{ pointerEvents: 'auto' }}
      aria-busy="true"
      aria-live="polite"
      role="status"
    >
      <Spinner className={cn('size-16', spinnerClassName)} />
      {text && (
        <p className="mt-4 text-sm text-neutral-rich-black font-medium">
          {text}
        </p>
      )}
    </div>
  );
}
