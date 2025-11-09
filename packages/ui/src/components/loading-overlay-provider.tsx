'use client';

import type { ReactElement, ReactNode } from 'react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { LoadingOverlay } from './loading-overlay';

type LoadingOverlayOptions = {
  text?: string;
  spinnerClassName?: string;
  overlayClassName?: string;
};

type LoadingOverlayContextValue = {
  showLoading: (options?: LoadingOverlayOptions) => void;
  hideLoading: () => void;
  withLoading: <T>(
    operation: () => Promise<T>,
    options?: LoadingOverlayOptions
  ) => Promise<T>;
};

const LoadingOverlayContext = createContext<
  LoadingOverlayContextValue | undefined
>(undefined);

type InternalState = {
  count: number;
  options: LoadingOverlayOptions;
};

const initialState: InternalState = { count: 0, options: {} };

export function LoadingOverlayProvider({
  children,
}: Readonly<{
  children: ReactNode;
}>): ReactElement {
  const [state, setState] = useState<InternalState>(initialState);

  const showLoading = useCallback((options?: LoadingOverlayOptions) => {
    setState((prev) => ({
      count: prev.count + 1,
      options: { ...prev.options, ...options },
    }));
  }, []);

  const hideLoading = useCallback(() => {
    setState((prev) => {
      const nextCount = Math.max(prev.count - 1, 0);
      if (nextCount === 0) {
        return initialState;
      }

      return {
        count: nextCount,
        options: prev.options,
      };
    });
  }, []);

  const withLoading = useCallback<LoadingOverlayContextValue['withLoading']>(
    async (operation, options) => {
      showLoading(options);
      try {
        return await operation();
      } finally {
        hideLoading();
      }
    },
    [hideLoading, showLoading]
  );

  const value = useMemo<LoadingOverlayContextValue>(
    () => ({
      showLoading,
      hideLoading,
      withLoading,
    }),
    [hideLoading, showLoading, withLoading]
  );

  return (
    <LoadingOverlayContext.Provider value={value}>
      {children}
      <LoadingOverlay
        isLoading={state.count > 0}
        text={state.options.text}
        spinnerClassName={state.options.spinnerClassName}
        overlayClassName={state.options.overlayClassName}
      />
    </LoadingOverlayContext.Provider>
  );
}

export function useLoadingOverlay(): LoadingOverlayContextValue {
  const context = useContext(LoadingOverlayContext);
  if (!context) {
    throw new Error(
      'useLoadingOverlay must be used within a LoadingOverlayProvider'
    );
  }
  return context;
}
