import { QueryClientProvider } from '@tanstack/react-query';
import * as React from 'react';

import ErrorBoundary from '~/app/ErrorBoundary';
import { Toaster } from '~/components/shared/Toast';
import { queryClient } from '~/misc/query';

type Props = {
  children: React.ReactNode;
};

export function AppProviders({ children }: Props) {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
