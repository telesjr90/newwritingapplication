import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { ThemeEvolution } from '../../components/analysis/ThemeEvolution';
import { rootReducer } from '../../store/rootReducer';
import { generateMockTheme } from '../../tests/utils/testDataGenerator';

describe('ThemeEvolution Integration', () => {
  const mockTheme = generateMockTheme();
  const mockStore = configureStore({
    reducer: rootReducer,
    preloadedState: {
      themes: {
        list: [
          mockTheme,
          {
            ...mockTheme,
            id: 'test-theme-2',
            name: 'Secondary Theme',
            strength: 0.5,
          },
        ],
        status: 'idle',
        error: null,
      },
    },
  });

  const renderComponent = () => {
    return render(
      <Provider store={mockStore}>
        <ThemeEvolution />
      </Provider>
    );
  };

  it('should render theme evolution chart with data points', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId('theme-evolution-chart')).toBeInTheDocument();
    });

    // Check theme names are displayed
    expect(screen.getByText('Test Theme')).toBeInTheDocument();
    expect(screen.getByText('Secondary Theme')).toBeInTheDocument();

    // Check data points are rendered
    const dataPoints = screen.getAllByTestId('theme-data-point');
    expect(dataPoints.length).toBeGreaterThan(0);
  });

  it('should display theme details on hover', async () => {
    renderComponent();
    const user = userEvent.setup();

    await waitFor(() => {
      expect(screen.getByTestId('theme-evolution-chart')).toBeInTheDocument();
    });

    const dataPoint = screen.getAllByTestId('theme-data-point')[0];
    await user.hover(dataPoint);

    // Check tooltip content
    expect(screen.getByText(/Strength: 0.5/)).toBeInTheDocument();
    expect(screen.getByText(/Chapter 1/)).toBeInTheDocument();
  });

  it('should allow theme filtering and comparison', async () => {
    renderComponent();
    const user = userEvent.setup();

    await waitFor(() => {
      expect(screen.getByTestId('theme-evolution-chart')).toBeInTheDocument();
    });

    const themeToggle = screen.getByRole('checkbox', { name: /Secondary Theme/i });
    await user.click(themeToggle);

    // Check filtered view
    const visibleThemes = screen.getAllByTestId('theme-line');
    expect(visibleThemes.length).toBe(1);
  });

  it('should handle empty theme list gracefully', async () => {
    const emptyStore = configureStore({
      reducer: rootReducer,
      preloadedState: {
        themes: {
          list: [],
          status: 'idle',
          error: null,
        },
      },
    });

    render(
      <Provider store={emptyStore}>
        <ThemeEvolution />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/No themes available/i)).toBeInTheDocument();
    });
  });

  it('should update chart when theme data changes', async () => {
    const { rerender } = renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId('theme-evolution-chart')).toBeInTheDocument();
    });

    // Update store with new theme data
    const updatedStore = configureStore({
      reducer: rootReducer,
      preloadedState: {
        themes: {
          list: [
            {
              ...mockTheme,
              occurrences: [
                ...mockTheme.occurrences,
                { chapter: 7, strength: 0.9 },
              ],
            },
          ],
          status: 'idle',
          error: null,
        },
      },
    });

    rerender(
      <Provider store={updatedStore}>
        <ThemeEvolution />
      </Provider>
    );

    await waitFor(() => {
      const dataPoints = screen.getAllByTestId('theme-data-point');
      expect(dataPoints.length).toBe(4); // Original 3 points + new point
    });
  });

  it('should display related themes section', async () => {
    renderComponent();
    const user = userEvent.setup();

    await waitFor(() => {
      expect(screen.getByTestId('theme-evolution-chart')).toBeInTheDocument();
    });

    const themeCard = screen.getByText('Test Theme');
    await user.click(themeCard);

    // Check related themes section
    expect(screen.getByTestId('related-themes')).toBeInTheDocument();
    expect(screen.getByText(/CONTRAST/)).toBeInTheDocument();
    expect(screen.getByText(/Strength: 0.6/)).toBeInTheDocument();
  });
});
