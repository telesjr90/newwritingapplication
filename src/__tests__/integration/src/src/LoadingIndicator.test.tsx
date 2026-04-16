import { LoadingIndicator } from '../../components/common/LoadingIndicator';
import { useLoading } from '../../contexts/LoadingContext';
import { act, render, screen, waitFor } from '../utils/testUtils';

describe('LoadingIndicator Integration', () => {
  const TestComponent = () => {
    const { startLoading, stopLoading } = useLoading();
    return (
      <div>
        <LoadingIndicator id="test-loading" />
        <button onClick={() => startLoading('test-loading')}>
          Start Loading
        </button>
        <button onClick={() => stopLoading('test-loading')}>
          Stop Loading
        </button>
      </div>
    );
  };

  it('shows and hides loading indicator correctly', async () => {
    render(<TestComponent />);

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();

    await act(async () => {
      screen.getByText('Start Loading').click();
    });

    await waitFor(() => {
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    await act(async () => {
      screen.getByText('Stop Loading').click();
    });

    await waitFor(() => {
      expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    });
  });

  it('handles multiple loading states correctly', async () => {
    const { startLoading, stopLoading } = useLoading();

    render(
      <div>
        <LoadingIndicator id="loading1" />
        <LoadingIndicator id="loading2" />
      </div>
    );

    await act(async () => {
      startLoading('loading1');
    });

    await waitFor(() => {
      expect(screen.getAllByRole('progressbar')).toHaveLength(1);
    });

    await act(async () => {
      startLoading('loading2');
    });

    await waitFor(() => {
      expect(screen.getAllByRole('progressbar')).toHaveLength(2);
    });

    await act(async () => {
      stopLoading('loading1');
    });

    await waitFor(() => {
      expect(screen.getAllByRole('progressbar')).toHaveLength(1);
    });
  });
});
