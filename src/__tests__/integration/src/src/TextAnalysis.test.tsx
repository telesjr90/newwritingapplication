import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { TextAnalysis } from '../../components/analysis/TextAnalysis';
import { rootReducer } from '../../store/rootReducer';
import { generateMockTextAnalysis } from '../../tests/utils/testDataGenerator';

describe('TextAnalysis Integration', () => {
  const mockStore = configureStore({
    reducer: rootReducer,
    preloadedState: {
      analysis: {
        currentAnalysis: generateMockTextAnalysis(),
        status: 'idle',
        error: null,
      },
    },
  });

  const renderComponent = () => {
    return render(
      <Provider store={mockStore}>
        <TextAnalysis />
      </Provider>
    );
  };

  it('should render text analysis with metrics', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId('text-analysis-metrics')).toBeInTheDocument();
    });

    expect(screen.getByText(/Readability/i)).toBeInTheDocument();
    expect(screen.getByText(/Sentiment/i)).toBeInTheDocument();
    expect(screen.getByText(/Complexity/i)).toBeInTheDocument();
  });

  it('should update analysis when text changes', async () => {
    renderComponent();
    const user = userEvent.setup();
    const textInput = screen.getByTestId('text-input');

    await user.type(textInput, 'New text for analysis');

    await waitFor(() => {
      const metrics = screen.getByTestId('text-analysis-metrics');
      expect(metrics).toHaveTextContent(/Processing/i);
    });
  });

  it('should display entities with correct types', async () => {
    renderComponent();

    await waitFor(() => {
      const entities = screen.getByTestId('text-analysis-entities');
      expect(entities).toBeInTheDocument();
    });

    expect(screen.getByText('Character1')).toBeInTheDocument();
    expect(screen.getByText('Location1')).toBeInTheDocument();
  });

  it('should handle analysis errors gracefully', async () => {
    const errorStore = configureStore({
      reducer: rootReducer,
      preloadedState: {
        analysis: {
          currentAnalysis: null,
          status: 'error',
          error: 'Failed to analyze text',
        },
      },
    });

    render(
      <Provider store={errorStore}>
        <TextAnalysis />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/Failed to analyze text/i)).toBeInTheDocument();
    });
  });
});
