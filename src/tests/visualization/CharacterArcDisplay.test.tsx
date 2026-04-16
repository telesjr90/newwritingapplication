import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CharacterArcDisplay } from '../../components/visualization/CharacterArcDisplay';
import { Character } from '../../types/analysis';

describe('CharacterArcDisplay', () => {
  const mockCharacters: Character[] = [
    {
      id: 'char1',
      name: 'Character 1',
      arc: [
        { timestamp: 1609459200000, value: 0.5, context: 'Beginning' },
        { timestamp: 1612137600000, value: 0.8, context: 'Middle' },
        { timestamp: 1614556800000, value: 0.3, context: 'End' }
      ],
      traits: ['brave', 'loyal'],
      relationships: [
        { targetId: 'char2', type: 'friend', strength: 0.8 }
      ]
    },
    {
      id: 'char2',
      name: 'Character 2',
      arc: [
        { timestamp: 1609459200000, value: 0.3, context: 'Start' },
        { timestamp: 1612137600000, value: 0.6, context: 'Middle' },
        { timestamp: 1614556800000, value: 0.9, context: 'End' }
      ],
      traits: ['cunning', 'ambitious'],
      relationships: [
        { targetId: 'char1', type: 'friend', strength: 0.8 }
      ]
    }
  ];

  it('renders without crashing', () => {
    render(
      <CharacterArcDisplay
        characters={mockCharacters}
        width={1000}
        height={600}
      />
    );
    expect(screen.getByTestId('character-arc-display')).toBeInTheDocument();
  });

  it('renders character arcs', () => {
    render(
      <CharacterArcDisplay
        characters={mockCharacters}
        width={1000}
        height={600}
      />
    );

    const arcs = screen.getAllByTestId('character-arc');
    expect(arcs).toHaveLength(mockCharacters.length);
  });

  it('handles character selection', () => {
    const handleCharacterClick = jest.fn();
    render(
      <CharacterArcDisplay
        characters={mockCharacters}
        width={1000}
        height={600}
        onCharacterClick={handleCharacterClick}
        selectedCharacterId="char1"
      />
    );

    const character = screen.getByTestId('character-char1');
    fireEvent.click(character);
    expect(handleCharacterClick).toHaveBeenCalledWith('char1');
  });

  it('handles timeline point clicks', () => {
    const handleTimelinePointClick = jest.fn();
    render(
      <CharacterArcDisplay
        characters={mockCharacters}
        width={1000}
        height={600}
        onTimelinePointClick={handleTimelinePointClick}
      />
    );

    const timelinePoint = screen.getByTestId('timeline-point-char1-0');
    fireEvent.click(timelinePoint);
    expect(handleTimelinePointClick).toHaveBeenCalledWith({
      characterId: 'char1',
      timestamp: mockCharacters[0].arc[0].timestamp,
      value: mockCharacters[0].arc[0].value,
      context: mockCharacters[0].arc[0].context
    });
  });

  it('shows relationships when enabled', () => {
    render(
      <CharacterArcDisplay
        characters={mockCharacters}
        width={1000}
        height={600}
        showRelationships={true}
      />
    );

    const relationships = screen.getAllByTestId(/^relationship-/);
    expect(relationships.length).toBeGreaterThan(0);
  });

  it('shows traits when enabled', () => {
    render(
      <CharacterArcDisplay
        characters={mockCharacters}
        width={1000}
        height={600}
        showTraits={true}
      />
    );

    mockCharacters.forEach(char => {
      char.traits.forEach(trait => {
        expect(screen.getByText(trait)).toBeInTheDocument();
      });
    });
  });

  it('highlights selected character', () => {
    render(
      <CharacterArcDisplay
        characters={mockCharacters}
        width={1000}
        height={600}
        selectedCharacterId="char1"
      />
    );

    const selectedArc = screen.getByTestId('character-arc-char1');
    const unselectedArc = screen.getByTestId('character-arc-char2');

    expect(selectedArc).toHaveStyle({ opacity: 1 });
    expect(unselectedArc).toHaveStyle({ opacity: 0.3 });
  });

  it('handles zoom and pan interactions', () => {
    render(
      <CharacterArcDisplay
        characters={mockCharacters}
        width={1000}
        height={600}
      />
    );

    const display = screen.getByTestId('character-arc-display');
    
    // Test zoom
    fireEvent.wheel(display, { deltaY: -100 });
    expect(display.querySelector('g')).toHaveAttribute('transform');

    // Test pan
    fireEvent.mouseDown(display, { clientX: 100, clientY: 100 });
    fireEvent.mouseMove(display, { clientX: 200, clientY: 100 });
    fireEvent.mouseUp(display);
    expect(display.querySelector('g')).toHaveAttribute('transform');
  });

  it('updates when characters change', () => {
    const { rerender } = render(
      <CharacterArcDisplay
        characters={mockCharacters}
        width={1000}
        height={600}
      />
    );

    const newCharacters = [
      ...mockCharacters,
      {
        id: 'char3',
        name: 'Character 3',
        arc: [
          { timestamp: 1609459200000, value: 0.4, context: 'Start' },
          { timestamp: 1614556800000, value: 0.7, context: 'End' }
        ],
        traits: ['wise'],
        relationships: []
      }
    ];

    rerender(
      <CharacterArcDisplay
        characters={newCharacters}
        width={1000}
        height={600}
      />
    );

    expect(screen.getByTestId('character-arc-char3')).toBeInTheDocument();
  });
}); 