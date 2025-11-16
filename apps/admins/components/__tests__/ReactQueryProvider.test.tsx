import { render, screen } from '@testing-library/react';
import { QueryClient, useQueryClient } from '@tanstack/react-query';
import React from 'react';
import { ReactQueryProvider } from '../ReactQueryProvider';

function renderWithProvider(ui: React.ReactElement) {
  return render(<ReactQueryProvider>{ui}</ReactQueryProvider>);
}

describe('ReactQueryProvider', () => {
  it('renders children with access to a query client', () => {
    const TestComponent = () => {
      const queryClient = useQueryClient();
      queryClient.setQueryData(['greeting'], 'hello');
      return <span>{queryClient.getQueryData(['greeting']) as string}</span>;
    };

    renderWithProvider(<TestComponent />);

    expect(screen.getByText('hello')).toBeInTheDocument();
  });

  it('provides a stable query client with configured defaults', () => {
    const observedClients: QueryClient[] = [];

    const Recorder = () => {
      const queryClient = useQueryClient();
      observedClients.push(queryClient);
      return null;
    };

    const { rerender } = renderWithProvider(<Recorder />);
    rerender(
      <ReactQueryProvider>
        <Recorder />
      </ReactQueryProvider>
    );

    expect(observedClients).toHaveLength(2);
    expect(observedClients[0]).toBe(observedClients[1]);

    const defaults = observedClients[0].getDefaultOptions().queries ?? {};
    expect(defaults.staleTime).toBe(5 * 60 * 1000);
    expect(defaults.retry).toBe(2);
  });
});
