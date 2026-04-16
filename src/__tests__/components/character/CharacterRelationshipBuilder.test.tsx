import { render, screen, within } from '../core/test-utils';
import { ThemeProvider, createTheme } from '@mui/material/styles';
;
import userEvent from '../core/test-utils';
import { CharacterRelationshipBuilder } from '../../../components/muse/CharacterRelationshipBuilder';
import {
  Character,
  RelationType,
  Relationship,
} from '../../../types/characterRelationships';

const mockTheme = createTheme();

const mockCharacters: Character[] = [
  {
    id: 'char1',
    name: 'Character 1',
    description: 'Main character',
    attributes: new Map(),
    traits: [],
    arc: {
      stages: [],
      currentStage: 0,
      progression: 0,
    },
  },
  {
    id: 'char2',
    name: 'Character 2',
    description: 'Supporting character',
    attributes: new Map(),
    traits: [],
    arc: {
      stages: [],
      currentStage: 0,
      progression: 0,
    },
  },
];

const mockRelationships: Relationship[] = [
  {
    id: 'rel1',
    sourceId: 'char1',
    targetId: 'char2',
    type: RelationType.Friend,
    strength: 0.8,
    attributes: new Map([['description', 'Best friends']]),
    dynamics: [],
    conflicts: [],
  },
];

describe('CharacterRelationshipBuilder', () => {
  const defaultProps = {
    characters: mockCharacters,
    relationships: mockRelationships,
    onEdit: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder {...defaultProps} />
      </ThemeProvider>
    );

    expect(screen.getByText('Add Relationship')).toBeInTheDocument();
  });

  it('displays existing relationships', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder {...defaultProps} />
      </ThemeProvider>
    );

    expect(screen.getByText(/Character 1/)).toBeInTheDocument();
    expect(screen.getByText(/friend/)).toBeInTheDocument();
    expect(screen.getByText(/Character 2/)).toBeInTheDocument();
    expect(screen.getByText('Best friends')).toBeInTheDocument();
  });

  it('opens dialog when Add Relationship button is clicked', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder {...defaultProps} />
      </ThemeProvider>
    );

    await userEvent.click(screen.getByText('Add Relationship'));
    expect(screen.getByText('New Relationship')).toBeInTheDocument();
  });

  it('handles relationship creation', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder {...defaultProps} />
      </ThemeProvider>
    );

    // Open dialog
    await userEvent.click(screen.getByText('Add Relationship'));

    // Fill form
    const sourceSelect = screen.getByLabelText('Source Character');
    const targetSelect = screen.getByLabelText('Target Character');
    const typeSelect = screen.getByLabelText('Relationship Type');
    const descriptionInput = screen.getByLabelText('Description');

    await userEvent.click(sourceSelect);
    await userEvent.click(screen.getByText('Character 1'));

    await userEvent.click(targetSelect);
    await userEvent.click(screen.getByText('Character 2'));

    await userEvent.click(typeSelect);
    await userEvent.click(screen.getByText('Mentor'));

    await userEvent.type(descriptionInput, 'Mentorship relationship');

    // Submit form
    await userEvent.click(screen.getByText('Create'));

    // Verify onEdit was called with correct operation
    expect(defaultProps.onEdit).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'add',
        target: 'relationship',
        after: expect.objectContaining({
          sourceId: 'char1',
          targetId: 'char2',
          type: RelationType.Mentor,
          strength: 0.5,
        }),
      })
    );
  });

  it('handles relationship editing', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder {...defaultProps} />
      </ThemeProvider>
    );

    // Click edit button
    const editButton = screen.getAllByLabelText('Edit relationship')[0];
    await userEvent.click(editButton);

    // Modify relationship
    const typeSelect = screen.getByLabelText('Relationship Type');
    await userEvent.click(typeSelect);
    await userEvent.click(screen.getByText('Mentor'));

    // Submit changes
    await userEvent.click(screen.getByText('Update'));

    // Verify onEdit was called with correct operation
    expect(defaultProps.onEdit).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'update',
        target: 'relationship',
        id: 'rel1',
      })
    );
  });

  it('handles relationship deletion', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder {...defaultProps} />
      </ThemeProvider>
    );

    // Click delete button
    const deleteButton = screen.getAllByLabelText('Delete relationship')[0];
    await userEvent.click(deleteButton);

    // Verify onEdit was called with correct operation
    expect(defaultProps.onEdit).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'delete',
        target: 'relationship',
        id: 'rel1',
        before: expect.any(Object),
        after: null,
      })
    );
  });

  it('filters relationships when selectedCharacterId is provided', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder
          {...defaultProps}
          selectedCharacterId="char1"
        />
      </ThemeProvider>
    );

    expect(screen.getByText(/Character 1/)).toBeInTheDocument();
    expect(screen.getByText(/friend/)).toBeInTheDocument();
  });

  it('disables editing in read-only mode', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder {...defaultProps} readOnly={true} />
      </ThemeProvider>
    );

    expect(screen.queryByText('Add Relationship')).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText('Edit relationship')
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText('Delete relationship')
    ).not.toBeInTheDocument();
  });

  it('validates required fields before submission', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder {...defaultProps} />
      </ThemeProvider>
    );

    // Open dialog
    await userEvent.click(screen.getByText('Add Relationship'));

    // Verify Create button is disabled when required fields are empty
    expect(screen.getByText('Create')).toBeDisabled();

    // Fill only source character
    const sourceSelect = screen.getByLabelText('Source Character');
    await userEvent.click(sourceSelect);
    await userEvent.click(screen.getByText('Character 1'));

    // Verify Create button is still disabled
    expect(screen.getByText('Create')).toBeDisabled();

    // Fill target character
    const targetSelect = screen.getByLabelText('Target Character');
    await userEvent.click(targetSelect);
    await userEvent.click(screen.getByText('Character 2'));

    // Verify Create button is enabled
    expect(screen.getByText('Create')).toBeEnabled();
  });

  it('prevents selecting same character as source and target', async () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipBuilder {...defaultProps} />
      </ThemeProvider>
    );

    // Open dialog
    await userEvent.click(screen.getByText('Add Relationship'));

    // Select source character
    const sourceSelect = screen.getByLabelText('Source Character');
    await userEvent.click(sourceSelect);
    await userEvent.click(screen.getByText('Character 1'));

    // Verify target select doesn't show the selected source character
    const targetSelect = screen.getByLabelText('Target Character');
    await userEvent.click(targetSelect);

    const targetOptions = within(screen.getByRole('listbox')).queryAllByText(
      'Character 1'
    );
    expect(targetOptions).toHaveLength(0);
  });
});
