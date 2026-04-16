import { fireEvent, render, screen } from '../core/test-utils';
import React from 'react';
;
import { CharacterDetails } from '../../../components/visualization/CharacterDetails';
import { Character, CharacterTrait, Mention } from '../../../types/dramatica';

// Mock logger
jest.mock('../../../utils/logger', () => ({
  createLogger: () => ({
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  }),
}));

describe('CharacterDetails', () => {
  const mockTrait: CharacterTrait = {
    name: 'Brave',
    confidence: 0.9,
    sentiment: 0.8,
    source: 'analysis',
  };

  const mockMention: Mention = {
    text: 'Character mention',
    startIndex: 0,
    endIndex: 16,
    confidence: 0.95,
    context: 'Full context of the mention',
  };

  const mockCharacter: Character = {
    id: '1',
    name: 'Test Character',
    description: 'Character description',
    mentions: [mockMention],
    traits: [mockTrait],
    archetype: 'protagonist',
  };

  it('should render character basic information', () => {
    render(<CharacterDetails character={mockCharacter} />);

    expect(screen.getByText(mockCharacter.name)).toBeInTheDocument();
    expect(screen.getByText(mockCharacter.description!)).toBeInTheDocument();
    expect(screen.getByText(mockCharacter.archetype!)).toBeInTheDocument();
  });

  describe('traits rendering', () => {
    it('should render character traits', () => {
      render(<CharacterDetails character={mockCharacter} />);

      expect(screen.getByText('Character Traits')).toBeInTheDocument();
      expect(screen.getByText(mockTrait.name)).toBeInTheDocument();
    });

    it('should handle trait click', () => {
      const onTraitClick = jest.fn();
      render(
        <CharacterDetails
          character={mockCharacter}
          onTraitClick={onTraitClick}
        />
      );

      fireEvent.click(screen.getByText(mockTrait.name));
      expect(onTraitClick).toHaveBeenCalledWith(mockTrait);
    });

    it('should handle trait click errors gracefully', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const onTraitClick = jest.fn().mockImplementation(() => {
        throw new Error('Trait click error');
      });

      render(
        <CharacterDetails
          character={mockCharacter}
          onTraitClick={onTraitClick}
        />
      );

      fireEvent.click(screen.getByText(mockTrait.name));
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should not render traits section if no traits', () => {
      const characterWithoutTraits = { ...mockCharacter, traits: [] };
      render(<CharacterDetails character={characterWithoutTraits} />);

      expect(screen.queryByText('Character Traits')).not.toBeInTheDocument();
    });

    it('should apply correct sentiment colors to traits', () => {
      const traitsWithDifferentSentiments: CharacterTrait[] = [
        { ...mockTrait, name: 'Positive', sentiment: 0.8 },
        { ...mockTrait, name: 'Neutral', sentiment: 0 },
        { ...mockTrait, name: 'Negative', sentiment: -0.8 },
      ];

      const characterWithMultipleTraits = {
        ...mockCharacter,
        traits: traitsWithDifferentSentiments,
      };

      render(<CharacterDetails character={characterWithMultipleTraits} />);

      const positiveChip = screen.getByText('Positive').closest('.MuiChip-root');
      const neutralChip = screen.getByText('Neutral').closest('.MuiChip-root');
      const negativeChip = screen.getByText('Negative').closest('.MuiChip-root');

      expect(positiveChip).toHaveClass('MuiChip-colorSuccess');
      expect(neutralChip).toHaveClass('MuiChip-colorDefault');
      expect(negativeChip).toHaveClass('MuiChip-colorError');
    });
  });

  describe('mentions rendering', () => {
    it('should render character mentions', () => {
      render(<CharacterDetails character={mockCharacter} />);

      expect(screen.getByText('Mentions')).toBeInTheDocument();
      expect(screen.getByText(mockMention.text)).toBeInTheDocument();
      expect(screen.getByText(mockMention.context!)).toBeInTheDocument();
    });

    it('should handle mention click', () => {
      const onMentionClick = jest.fn();
      render(
        <CharacterDetails
          character={mockCharacter}
          onMentionClick={onMentionClick}
        />
      );

      fireEvent.click(screen.getByText(mockMention.text));
      expect(onMentionClick).toHaveBeenCalledWith(mockMention);
    });

    it('should handle mention click errors gracefully', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const onMentionClick = jest.fn().mockImplementation(() => {
        throw new Error('Mention click error');
      });

      render(
        <CharacterDetails
          character={mockCharacter}
          onMentionClick={onMentionClick}
        />
      );

      fireEvent.click(screen.getByText(mockMention.text));
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should not render mentions section if no mentions', () => {
      const characterWithoutMentions = { ...mockCharacter, mentions: [] };
      render(<CharacterDetails character={characterWithoutMentions} />);

      expect(screen.queryByText('Mentions')).not.toBeInTheDocument();
    });
  });

  describe('optional fields', () => {
    it('should render without description', () => {
      const characterWithoutDescription = { ...mockCharacter, description: undefined };
      render(<CharacterDetails character={characterWithoutDescription} />);

      expect(screen.queryByText('Character description')).not.toBeInTheDocument();
    });

    it('should render without archetype', () => {
      const characterWithoutArchetype = { ...mockCharacter, archetype: undefined };
      render(<CharacterDetails character={characterWithoutArchetype} />);

      expect(screen.queryByText('protagonist')).not.toBeInTheDocument();
    });
  });

  describe('divider rendering', () => {
    it('should render divider between sections when both traits and mentions exist', () => {
      render(<CharacterDetails character={mockCharacter} />);

      const dividers = document.querySelectorAll('.MuiDivider-root');
      expect(dividers.length).toBeGreaterThan(1);
    });

    it('should not render extra divider when only one section exists', () => {
      const characterWithoutMentions = { ...mockCharacter, mentions: [] };
      render(<CharacterDetails character={characterWithoutMentions} />);

      const dividers = document.querySelectorAll('.MuiDivider-root');
      expect(dividers.length).toBe(1);
    });
  });
}); 