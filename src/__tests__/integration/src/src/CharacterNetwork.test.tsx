import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { CharacterNetwork } from '../../components/analysis/CharacterNetwork';
import { rootReducer } from '../../store/rootReducer';
import { generateMockCharacter } from '../../tests/utils/testDataGenerator';

describe('CharacterNetwork Integration', () => {
  const mockCharacter = generateMockCharacter();
  const mockStore = configureStore({
    reducer: rootReducer,
    preloadedState: {
      characters: {
        list: [
          mockCharacter,
          {
            ...mockCharacter,
            id: 'test-character-2',
            name: 'Secondary Character',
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
        <CharacterNetwork />
      </Provider>
    );
  };

  it('should render character network with nodes and edges', async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId('character-network')).toBeInTheDocument();
    });

    // Check character nodes are rendered
    expect(screen.getByText('Test Character')).toBeInTheDocument();
    expect(screen.getByText('Secondary Character')).toBeInTheDocument();

    // Check relationship indicators
    expect(screen.getByTestId('relationship-ALLY')).toBeInTheDocument();
  });

  it('should display character details on node click', async () => {
    renderComponent();
    const user = userEvent.setup();

    await waitFor(() => {
      expect(screen.getByTestId('character-network')).toBeInTheDocument();
    });

    const characterNode = screen.getByText('Test Character');
    await user.click(characterNode);

    // Check character details panel
    expect(screen.getByText('Role: PROTAGONIST')).toBeInTheDocument();
    expect(screen.getByText('brave')).toBeInTheDocument();
    expect(screen.getByText('intelligent')).toBeInTheDocument();
  });

  it('should allow filtering relationships by type', async () => {
    renderComponent();
    const user = userEvent.setup();

    await waitFor(() => {
      expect(screen.getByTestId('character-network')).toBeInTheDocument();
    });

    const filterButton = screen.getByRole('button', { name: /Filter/i });
    await user.click(filterButton);

    const allyFilter = screen.getByRole('checkbox', { name: /Ally/i });
    await user.click(allyFilter);

    // Check filtered view
    expect(screen.getByTestId('relationship-ALLY')).toHaveStyle({
      opacity: '1',
    });
  });

  it('should handle empty character list gracefully', async () => {
    const emptyStore = configureStore({
      reducer: rootReducer,
      preloadedState: {
        characters: {
          list: [],
          status: 'idle',
          error: null,
        },
      },
    });

    render(
      <Provider store={emptyStore}>
        <CharacterNetwork />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/No characters available/i)).toBeInTheDocument();
    });
  });

  it('should update network when character relationships change', async () => {
    const { rerender } = renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId('character-network')).toBeInTheDocument();
    });

    // Update store with new relationship
    const updatedStore = configureStore({
      reducer: rootReducer,
      preloadedState: {
        characters: {
          list: [
            {
              ...mockCharacter,
              relationships: [
                ...mockCharacter.relationships,
                {
                  characterId: 'test-character-3',
                  type: 'RIVAL',
                  strength: 0.6,
                },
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
        <CharacterNetwork />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('relationship-RIVAL')).toBeInTheDocument();
    });
  });
});
