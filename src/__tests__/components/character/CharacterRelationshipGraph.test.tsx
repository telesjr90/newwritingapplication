import { render, screen } from '../core/test-utils';
import { ThemeProvider, createTheme } from '@mui/material/styles';
;
import { CharacterRelationshipGraph } from '../../../components/muse/CharacterRelationshipGraph';
import {
  CharacterRelationshipAnalysis,
  RelationType,
} from '../../../types/characterRelationships';

// Mock vis-network
jest.mock('vis-network', () => ({
  Network: jest.fn().mockImplementation(() => ({
    on: jest.fn(),
    destroy: jest.fn(),
    setOptions: jest.fn(),
    getPositions: jest.fn().mockReturnValue({ node1: { x: 0, y: 0 } }),
  })),
  DataSet: jest.fn().mockImplementation(data => data),
}));

const mockTheme = createTheme();

const mockAnalysis: CharacterRelationshipAnalysis = {
  characters: [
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
  ],
  relationships: [
    {
      id: 'rel1',
      sourceId: 'char1',
      targetId: 'char2',
      type: RelationType.Friend,
      strength: 0.8,
      attributes: new Map(),
      dynamics: [],
      conflicts: [],
    },
  ],
  version: '1.0',
  lastUpdated: Date.now(),
};

describe('CharacterRelationshipGraph', () => {
  const defaultProps = {
    analysis: mockAnalysis,
    onNodeSelect: jest.fn(),
    onEdgeSelect: jest.fn(),
    onGraphUpdate: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipGraph {...defaultProps} />
      </ThemeProvider>
    );

    expect(screen.getByRole('application')).toBeInTheDocument();
  });

  it('has correct ARIA label', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipGraph {...defaultProps} />
      </ThemeProvider>
    );

    const graph = screen.getByRole('application');
    expect(graph).toHaveAttribute(
      'aria-label',
      'Character relationship graph with 2 characters and 1 relationships. Use arrow keys to navigate between nodes.'
    );
  });

  it('is keyboard focusable', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipGraph {...defaultProps} />
      </ThemeProvider>
    );

    const graph = screen.getByRole('application');
    expect(graph).toHaveAttribute('tabIndex', '0');
  });

  it('applies custom visualization options', () => {
    const customOptions = {
      layout: 'hierarchical' as const,
      grouping: false,
      labels: false,
      arrows: false,
      physics: false,
      theme: 'dark' as const,
    };

    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipGraph {...defaultProps} options={customOptions} />
      </ThemeProvider>
    );

    // Verify that Network was called with the custom options
    expect(require('vis-network').Network).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.any(Object),
      expect.objectContaining({
        layout: expect.objectContaining({
          hierarchical: expect.any(Object),
        }),
        physics: false,
      })
    );
  });

  it('handles read-only mode', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipGraph {...defaultProps} readOnly={true} />
      </ThemeProvider>
    );

    // Verify that Network was called with dragNodes disabled
    expect(require('vis-network').Network).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      expect.any(Object),
      expect.objectContaining({
        interaction: expect.objectContaining({
          dragNodes: false,
        }),
      })
    );
  });

  it('cleans up network on unmount', () => {
    const { unmount } = render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipGraph {...defaultProps} />
      </ThemeProvider>
    );

    unmount();

    // Verify that destroy was called
    expect(
      require('vis-network').Network.mock.results[0].value.destroy
    ).toHaveBeenCalled();
  });

  // Add more tests as needed for specific interactions and edge cases
});

// Test the CharacterRelationshipGraph with empty data
describe('CharacterRelationshipGraph with empty data', () => {
  const emptyAnalysis: CharacterRelationshipAnalysis = {
    characters: [],
    relationships: [],
    version: '1.0',
    lastUpdated: Date.now(),
  };

  it('renders with empty data', () => {
    render(
      <ThemeProvider theme={mockTheme}>
        <CharacterRelationshipGraph
          analysis={emptyAnalysis}
          onNodeSelect={jest.fn()}
          onEdgeSelect={jest.fn()}
          onGraphUpdate={jest.fn()}
        />
      </ThemeProvider>
    );

    const graph = screen.getByRole('application');
    expect(graph).toHaveAttribute(
      'aria-label',
      'Character relationship graph with 0 characters and 0 relationships. Use arrow keys to navigate between nodes.'
    );
  });
});
