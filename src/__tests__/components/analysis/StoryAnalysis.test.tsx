import { fireEvent, render, screen } from '../core/test-utils';
import React from 'react';
;
import { StoryAnalysis } from '../../../components/analysis/StoryAnalysis';
import { DramaticaAnalysis, Character } from '../../../types/dramatica';

// Mock child components
jest.mock('../../../components/visualization/CharacterNetwork', () => ({
  CharacterNetwork: ({ onCharacterSelect }: { onCharacterSelect: (char: Character) => void }) => (
    <div data-testid="character-network">
      <button onClick={() => onCharacterSelect(mockCharacter)}>
        Select Character
      </button>
    </div>
  ),
}));

jest.mock('../../../components/visualization/CharacterDetails', () => ({
  CharacterDetails: ({ character }: { character: Character }) => (
    <div data-testid="character-details">
      Character Details: {character.name}
    </div>
  ),
}));

// Mock logger
jest.mock('../../../utils/logger', () => ({
  createLogger: () => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  }),
}));

const mockCharacter: Character = {
  id: '1',
  name: 'Test Character',
  description: 'Test Description',
  type: 'character',
  confidence: 0.9,
  attributes: {},
  metadata: {
    detectionMethod: 'test',
    processingTimeMs: 100,
    version: '1.0.0',
  },
};

const mockAnalysis: DramaticaAnalysis = {
  id: 'analysis-1',
  projectId: 1,
  timestamp: '2024-01-01T00:00:00Z',
  version: '1.0.0',
  confidence: 0.85,
  elements: [mockCharacter],
  relationships: [],
  metadata: {
    processingTimeMs: 1500,
    wordCount: 1000,
    characterCount: 1,
    analyzerVersion: '1.0.0',
    modelVersion: '1.0.0',
  },
  summary: {
    mainCharacter: 'Main Character',
    antagonist: 'Antagonist',
    mainConflict: 'Main Conflict',
    themes: ['Theme 1', 'Theme 2'],
    genre: 'Drama',
    tone: 'Serious',
  },
};

describe('StoryAnalysis', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render analysis summary', () => {
    render(<StoryAnalysis analysis={mockAnalysis} />);

    expect(screen.getByText('Story Analysis')).toBeInTheDocument();
    expect(screen.getByText(/Confidence: 85\.0%/)).toBeInTheDocument();
    expect(screen.getByText(/Main Character: Main Character/)).toBeInTheDocument();
    expect(screen.getByText(/Antagonist: Antagonist/)).toBeInTheDocument();
    expect(screen.getByText(/Main Conflict: Main Conflict/)).toBeInTheDocument();
    expect(screen.getByText('Theme 1')).toBeInTheDocument();
    expect(screen.getByText('Theme 2')).toBeInTheDocument();
  });

  it('should render character network', () => {
    render(<StoryAnalysis analysis={mockAnalysis} />);
    expect(screen.getByTestId('character-network')).toBeInTheDocument();
  });

  it('should show placeholder when no character is selected', () => {
    render(<StoryAnalysis analysis={mockAnalysis} />);
    expect(screen.getByText('Select a character to view details')).toBeInTheDocument();
  });

  it('should handle character selection', () => {
    const onCharacterSelect = jest.fn();
    render(
      <StoryAnalysis
        analysis={mockAnalysis}
        onCharacterSelect={onCharacterSelect}
      />
    );

    fireEvent.click(screen.getByText('Select Character'));

    expect(screen.getByTestId('character-details')).toBeInTheDocument();
    expect(screen.getByText(`Character Details: ${mockCharacter.name}`)).toBeInTheDocument();
    expect(onCharacterSelect).toHaveBeenCalledWith(mockCharacter);
  });

  it('should handle character selection errors gracefully', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const onCharacterSelect = jest.fn().mockImplementation(() => {
      throw new Error('Selection error');
    });

    render(
      <StoryAnalysis
        analysis={mockAnalysis}
        onCharacterSelect={onCharacterSelect}
      />
    );

    fireEvent.click(screen.getByText('Select Character'));
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should render analysis metadata', () => {
    render(<StoryAnalysis analysis={mockAnalysis} />);

    expect(screen.getByText(/Analysis completed in 1500ms/)).toBeInTheDocument();
    expect(screen.getByText(/Analyzer version: 1\.0\.0/)).toBeInTheDocument();
  });

  it('should filter non-character elements from network', () => {
    const analysisWithMixedElements = {
      ...mockAnalysis,
      elements: [
        mockCharacter,
        {
          ...mockCharacter,
          id: '2',
          type: 'theme',
        },
      ],
    };

    render(<StoryAnalysis analysis={analysisWithMixedElements} />);
    expect(screen.getByTestId('character-network')).toBeInTheDocument();
  });

  describe('responsive layout', () => {
    it('should use Grid layout with correct spacing', () => {
      render(<StoryAnalysis analysis={mockAnalysis} />);
      
      const gridContainer = document.querySelector('.MuiGrid-container');
      expect(gridContainer).toHaveClass('MuiGrid-spacing-xs-3');
    });

    it('should render network and details in correct grid layout', () => {
      render(<StoryAnalysis analysis={mockAnalysis} />);
      
      const gridItems = document.querySelectorAll('.MuiGrid-item');
      expect(gridItems.length).toBe(4); // Summary, Network, Details, Metadata
    });
  });

  describe('optional fields rendering', () => {
    it('should handle missing summary fields', () => {
      const analysisWithoutOptionalFields = {
        ...mockAnalysis,
        summary: {
          ...mockAnalysis.summary,
          mainCharacter: undefined,
          antagonist: undefined,
          mainConflict: undefined,
          themes: [],
        },
      };

      render(<StoryAnalysis analysis={analysisWithoutOptionalFields} />);

      expect(screen.queryByText(/Main Character:/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Antagonist:/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Main Conflict:/)).not.toBeInTheDocument();
      expect(screen.queryByText('Themes:')).not.toBeInTheDocument();
    });
  });
}); 