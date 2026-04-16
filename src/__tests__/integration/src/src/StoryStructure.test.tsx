import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { StoryStructure } from '../../components/analysis/StoryStructure';
import { rootReducer } from '../../store/rootReducer';
import { generateMockStoryStructure } from '../../tests/utils/testDataGenerator';

describe('StoryStructure Integration', () => {
  const mockStore = configureStore({
    reducer: rootReducer,
    preloadedState: {
      story: {
        structure: generateMockStoryStructure(),
        status: 'idle',
        error: null,
      },
    },
  });

  const renderComponent = () => {
    return render(
      <Provider store={mockStore}>
        <StoryStructure />
      </Provider>
    );
  };

  it('should render story structure with acts and scenes', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId('story-structure')).toBeInTheDocument();
    });

    // Check acts are rendered
    expect(screen.getByText('Act 1')).toBeInTheDocument();
    expect(screen.getByText('Act 2')).toBeInTheDocument();

    // Check scenes are rendered
    expect(screen.getByText('Scene 1')).toBeInTheDocument();
    expect(screen.getByText('Scene 2')).toBeInTheDocument();
    expect(screen.getByText('Scene 3')).toBeInTheDocument();
    expect(screen.getByText('Scene 4')).toBeInTheDocument();
  });

  it('should display scene details when clicked', async () => {
    renderComponent();
    const user = userEvent.setup();

    await waitFor(() => {
      expect(screen.getByTestId('story-structure')).toBeInTheDocument();
    });

    const scene1 = screen.getByText('Scene 1');
    await user.click(scene1);

    expect(screen.getByText('Opening scene')).toBeInTheDocument();
  });

  it('should allow navigation between acts', async () => {
    renderComponent();
    const user = userEvent.setup();

    await waitFor(() => {
      expect(screen.getByTestId('story-structure')).toBeInTheDocument();
    });

    const act2Button = screen.getByRole('button', { name: /Act 2/i });
    await user.click(act2Button);

    expect(screen.getByText('Rising action')).toBeInTheDocument();
    expect(screen.getByText('Midpoint')).toBeInTheDocument();
  });

  it('should handle empty story structure gracefully', async () => {
    const emptyStore = configureStore({
      reducer: rootReducer,
      preloadedState: {
        story: {
          structure: null,
          status: 'idle',
          error: null,
        },
      },
    });

    render(
      <Provider store={emptyStore}>
        <StoryStructure />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/No story structure available/i)).toBeInTheDocument();
    });
  });

  it('should handle loading state', async () => {
    const loadingStore = configureStore({
      reducer: rootReducer,
      preloadedState: {
        story: {
          structure: null,
          status: 'loading',
          error: null,
        },
      },
    });

    render(
      <Provider store={loadingStore}>
        <StoryStructure />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('story-structure-loading')).toBeInTheDocument();
    });
  });
});
