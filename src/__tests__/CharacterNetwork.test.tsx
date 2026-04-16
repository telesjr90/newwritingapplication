import { fireEvent, render, screen } from 'utils/test-utils';
import React from 'react';
;
import { CharacterNetwork } from '../components/CharacterNetwork';

const mockCharacters = [
  { id: '1', name: 'Character A', relationships: ['2', '3'] },
  { id: '2', name: 'Character B', relationships: ['1'] },
  { id: '3', name: 'Character C', relationships: ['1'] }
];

const mockRelationships = [
  { source: '1', target: '2', type: 'friend', strength: 0.8 },
  { source: '1', target: '3', type: 'enemy', strength: 0.6 },
  { source: '2', target: '3', type: 'neutral', strength: 0.3 }
];

describe('CharacterNetwork Component', () => {
  test('renders character network visualization', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    expect(screen.getByTestId('network-canvas')).toBeInTheDocument();
    expect(screen.getByText('Character A')).toBeInTheDocument();
    expect(screen.getByText('Character B')).toBeInTheDocument();
    expect(screen.getByText('Character C')).toBeInTheDocument();
  });

  test('handles zoom interactions', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    const canvas = screen.getByTestId('network-canvas');
    
    // Zoom in
    fireEvent.wheel(canvas, { deltaY: -100 });
    expect(canvas).toHaveAttribute('data-zoom-level', '1.1');

    // Zoom out
    fireEvent.wheel(canvas, { deltaY: 100 });
    expect(canvas).toHaveAttribute('data-zoom-level', '1');
  });

  test('handles pan interactions', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    const canvas = screen.getByTestId('network-canvas');
    
    // Pan
    fireEvent.mouseDown(canvas, { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(canvas, { clientX: 100, clientY: 100 });
    fireEvent.mouseUp(canvas);

    expect(canvas).toHaveAttribute('data-pan-x', '100');
    expect(canvas).toHaveAttribute('data-pan-y', '100');
  });

  test('displays relationship details on hover', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    const relationship = screen.getByTestId('relationship-1-2');
    fireEvent.mouseEnter(relationship);

    expect(screen.getByText('Relationship: friend')).toBeInTheDocument();
    expect(screen.getByText('Strength: 0.8')).toBeInTheDocument();
  });

  test('handles character selection', () => {
    const onSelect = jest.fn();
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
        onSelectCharacter={onSelect}
      />
    );

    const character = screen.getByText('Character A');
    fireEvent.click(character);

    expect(onSelect).toHaveBeenCalledWith(mockCharacters[0]);
  });

  test('updates when data changes', () => {
    const { rerender } = render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    const updatedCharacters = [
      ...mockCharacters,
      { id: '4', name: 'Character D', relationships: ['1'] }
    ];

    const updatedRelationships = [
      ...mockRelationships,
      { source: '1', target: '4', type: 'friend', strength: 0.7 }
    ];

    rerender(
      <CharacterNetwork
        characters={updatedCharacters}
        relationships={updatedRelationships}
      />
    );

    expect(screen.getByText('Character D')).toBeInTheDocument();
  });

  test('handles graph layout controls', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    const forceButton = screen.getByRole('button', { name: /force/i });
    const circularButton = screen.getByRole('button', { name: /circular/i });

    fireEvent.click(circularButton);
    expect(screen.getByTestId('network-canvas')).toHaveAttribute('data-layout', 'circular');

    fireEvent.click(forceButton);
    expect(screen.getByTestId('network-canvas')).toHaveAttribute('data-layout', 'force');
  });
}); 