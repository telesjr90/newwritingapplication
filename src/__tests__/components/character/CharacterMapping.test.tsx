import { act, fireEvent, render, screen } from '../core/test-utils';
import '@testing-library/jest-dom';
;
import userEvent from '../core/test-utils';
;
import { CharacterEditor } from '../../../components/character/CharacterEditor';
import { CharacterMapping } from '../../../components/character/CharacterMapping';
import { CharacterNetwork } from '../../../components/character/CharacterNetwork';
import { sampleCharacters } from '../../../data/sampleCharacters';
import { useCharacterMapping } from '../../../hooks/useCharacterMapping';

// Mock the useCharacterMapping hook
jest.mock('../../../hooks/useCharacterMapping');

// Mock vis-network
jest.mock('vis-network', () => ({
  Network: jest.fn().mockImplementation(() => ({
    on: jest.fn(),
    destroy: jest.fn(),
    setData: jest.fn(),
    fit: jest.fn(),
  })),
}));

const mockNetworkData = {
  nodes: sampleCharacters.map(char => ({ id: char.id, label: char.name })),
  edges: sampleCharacters.flatMap(char =>
    char.relationships.map(rel => ({
      from: char.id,
      to: rel.targetId,
      strength: rel.strength,
      type: rel.type,
    }))
  ),
};

describe('CharacterMapping', () => {
  beforeEach(() => {
    (useCharacterMapping as jest.Mock).mockReturnValue({
      characters: sampleCharacters,
      loading: false,
      error: null,
      networkData: mockNetworkData,
      createCharacter: jest.fn(),
      updateCharacter: jest.fn(),
      deleteCharacter: jest.fn(),
      createRelationship: jest.fn(),
      updateRelationship: jest.fn(),
      deleteRelationship: jest.fn(),
    });
  });

  it('renders loading state', () => {
    (useCharacterMapping as jest.Mock).mockReturnValue({
      loading: true,
      error: null,
    });

    render(<CharacterMapping />);
    expect(screen.getByText(/loading character mapping/i)).toBeInTheDocument();
  });

  it('renders error state', () => {
    const errorMessage = 'Failed to load characters';
    (useCharacterMapping as jest.Mock).mockReturnValue({
      loading: false,
      error: errorMessage,
    });

    render(<CharacterMapping />);
    expect(screen.getByText(new RegExp(errorMessage, 'i'))).toBeInTheDocument();
  });

  it('renders character network and editor when character is selected', async () => {
    render(<CharacterMapping />);

    const network = screen.getByTestId('character-network');
    await act(async () => {
      fireEvent.click(network);
    });

    expect(screen.getByTestId('character-editor')).toBeInTheDocument();
  });

  it('closes editor when close button is clicked', async () => {
    render(<CharacterMapping />);

    const network = screen.getByTestId('character-network');
    await act(async () => {
      fireEvent.click(network);
    });

    const closeButton = screen.getByRole('button', { name: /close/i });
    await act(async () => {
      fireEvent.click(closeButton);
    });

    expect(screen.queryByTestId('character-editor')).not.toBeInTheDocument();
  });
});

describe('CharacterNetwork', () => {
  const mockOnCharacterSelect = jest.fn();
  const mockOnRelationshipSelect = jest.fn();

  beforeEach(() => {
    (useCharacterMapping as jest.Mock).mockReturnValue({
      networkData: mockNetworkData,
      loading: false,
      error: null,
    });
  });

  it('initializes vis-network with correct data', () => {
    render(
      <CharacterNetwork
        onCharacterSelect={mockOnCharacterSelect}
        onRelationshipSelect={mockOnRelationshipSelect}
      />
    );

    expect(screen.getByTestId('character-network')).toBeInTheDocument();
  });

  it('calls onCharacterSelect when a node is clicked', async () => {
    render(
      <CharacterNetwork
        onCharacterSelect={mockOnCharacterSelect}
        onRelationshipSelect={mockOnRelationshipSelect}
      />
    );

    const network = screen.getByTestId('character-network');
    await act(async () => {
      // Simulate network node selection event
      const event = new CustomEvent('select', {
        detail: { nodes: [sampleCharacters[0].id] },
      });
      network.dispatchEvent(event);
    });

    expect(mockOnCharacterSelect).toHaveBeenCalledWith(sampleCharacters[0].id);
  });
});

describe('CharacterEditor', () => {
  const mockCharacter = sampleCharacters[0]; // Harry Potter
  const mockOnClose = jest.fn();

  beforeEach(() => {
    (useCharacterMapping as jest.Mock).mockReturnValue({
      characters: sampleCharacters,
      loading: false,
      error: null,
      updateCharacter: jest.fn(),
      createRelationship: jest.fn(),
      updateRelationship: jest.fn(),
      deleteRelationship: jest.fn(),
    });
  });

  it('renders character details when character is selected', () => {
    render(
      <CharacterEditor characterId={mockCharacter.id} onClose={mockOnClose} />
    );

    expect(screen.getByText(mockCharacter.name)).toBeInTheDocument();
  });

  it('handles basic info updates', async () => {
    const { updateCharacter } = useCharacterMapping();
    render(
      <CharacterEditor characterId={mockCharacter.id} onClose={mockOnClose} />
    );

    await act(async () => {
      fireEvent.click(screen.getByText(/basic info/i));
    });

    const nameInput = screen.getByTestId('character-name-input');
    await act(async () => {
      await userEvent.type(nameInput, 'New Name');
      fireEvent.submit(screen.getByTestId('basic-info-form'));
    });

    expect(updateCharacter).toHaveBeenCalledWith(
      mockCharacter.id,
      expect.objectContaining({
        name: 'New Name',
      })
    );
  });

  it('handles trait updates', async () => {
    const { updateCharacter } = useCharacterMapping();
    render(
      <CharacterEditor characterId={mockCharacter.id} onClose={mockOnClose} />
    );

    await act(async () => {
      fireEvent.click(screen.getByText(/traits/i));
    });

    const traitSlider = screen.getByTestId('trait-slider-Bravery');
    await act(async () => {
      fireEvent.change(traitSlider, { target: { value: '0.9' } });
    });

    expect(updateCharacter).toHaveBeenCalledWith(
      mockCharacter.id,
      expect.objectContaining({
        traits: expect.arrayContaining([
          expect.objectContaining({
            name: 'Bravery',
            value: 0.9,
          }),
        ]),
      })
    );
  });

  it('handles relationship updates', async () => {
    const { createRelationship } = useCharacterMapping();
    render(
      <CharacterEditor characterId={mockCharacter.id} onClose={mockOnClose} />
    );

    await act(async () => {
      fireEvent.click(screen.getByText(/relationships/i));
    });

    const relationshipSelect = screen.getByTestId('relationship-type-select');
    await act(async () => {
      fireEvent.change(relationshipSelect, { target: { value: 'friend' } });
    });

    expect(createRelationship).toHaveBeenCalledWith(
      mockCharacter.id,
      expect.objectContaining({
        type: 'friend',
      })
    );
  });

  it('handles relationship deletion', async () => {
    const { deleteRelationship } = useCharacterMapping();
    render(
      <CharacterEditor characterId={mockCharacter.id} onClose={mockOnClose} />
    );

    await act(async () => {
      fireEvent.click(screen.getByText(/relationships/i));
    });

    const deleteButton = screen.getByTestId('delete-relationship-2');
    await act(async () => {
      fireEvent.click(deleteButton);
    });

    expect(deleteRelationship).toHaveBeenCalledWith(mockCharacter.id, '2');
  });
});
