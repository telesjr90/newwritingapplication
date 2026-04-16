import { fireEvent, render, screen } from '../core/test-utils';
import React from 'react';
;
import { CharacterNetwork } from '../../../components/visualization/CharacterNetwork';
import { Network } from 'vis-network';
import { DataSet } from 'vis-data';

// Mock vis-network
jest.mock('vis-network', () => ({
  Network: jest.fn().mockImplementation(() => ({
    on: jest.fn(),
    destroy: jest.fn(),
  })),
}));

// Mock vis-data
jest.mock('vis-data', () => ({
  DataSet: jest.fn().mockImplementation(data => ({
    data,
    add: jest.fn(),
    remove: jest.fn(),
    update: jest.fn(),
  })),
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

describe('CharacterNetwork', () => {
  const mockCharacters = [
    {
      id: '1',
      name: 'Character 1',
      description: 'Description 1',
      mentions: [{ text: 'mention', startIndex: 0, endIndex: 7, confidence: 0.9 }],
      archetype: 'protagonist',
    },
    {
      id: '2',
      name: 'Character 2',
      description: 'Description 2',
      mentions: [],
      archetype: 'antagonist',
    },
  ];

  const mockRelationships = [
    {
      id: 'rel1',
      sourceId: '1',
      targetId: '2',
      type: 'antagonist',
      strength: 0.8,
      description: 'Enemies',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render without crashing', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    expect(screen.getByRole('presentation')).toBeInTheDocument();
  });

  it('should initialize network with correct data', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    expect(DataSet).toHaveBeenCalledTimes(2); // Once for nodes, once for edges
    expect(Network).toHaveBeenCalledTimes(1);

    const networkCall = (Network as jest.Mock).mock.calls[0];
    expect(networkCall[1]).toHaveProperty('nodes');
    expect(networkCall[1]).toHaveProperty('edges');
    expect(networkCall[2]).toHaveProperty('nodes');
    expect(networkCall[2]).toHaveProperty('edges');
    expect(networkCall[2]).toHaveProperty('physics');
  });

  it('should handle character selection', () => {
    const onCharacterSelect = jest.fn();
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
        onCharacterSelect={onCharacterSelect}
      />
    );

    const network = (Network as jest.Mock).mock.instances[0];
    const onSelectCallback = network.on.mock.calls.find(
      call => call[0] === 'selectNode'
    )[1];

    // Simulate node selection
    onSelectCallback({ nodes: ['1'] });
    expect(onCharacterSelect).toHaveBeenCalledWith(mockCharacters[0]);
  });

  it('should handle empty data gracefully', () => {
    render(<CharacterNetwork characters={[]} relationships={[]} />);

    expect(DataSet).toHaveBeenCalledWith([]);
    expect(Network).toHaveBeenCalled();
  });

  it('should apply custom dimensions', () => {
    const customHeight = '800px';
    const customWidth = '1200px';

    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
        height={customHeight}
        width={customWidth}
      />
    );

    const container = screen.getByRole('presentation');
    expect(container).toHaveStyle({
      height: customHeight,
      width: customWidth,
    });
  });

  it('should cleanup network on unmount', () => {
    const { unmount } = render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    unmount();

    const network = (Network as jest.Mock).mock.instances[0];
    expect(network.destroy).toHaveBeenCalled();
  });

  it('should handle network initialization errors', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    (Network as jest.Mock).mockImplementationOnce(() => {
      throw new Error('Network initialization failed');
    });

    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('should create correct node data', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    const nodesDataSet = (DataSet as jest.Mock).mock.calls[0][0];
    expect(nodesDataSet).toHaveLength(mockCharacters.length);
    expect(nodesDataSet[0]).toMatchObject({
      id: mockCharacters[0].id,
      label: mockCharacters[0].name,
      title: mockCharacters[0].description,
      value: mockCharacters[0].mentions.length,
      group: mockCharacters[0].archetype,
    });
  });

  it('should create correct edge data', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    const edgesDataSet = (DataSet as jest.Mock).mock.calls[1][0];
    expect(edgesDataSet).toHaveLength(mockRelationships.length);
    expect(edgesDataSet[0]).toMatchObject({
      id: `${mockRelationships[0].sourceId}-${mockRelationships[0].targetId}`,
      from: mockRelationships[0].sourceId,
      to: mockRelationships[0].targetId,
      label: mockRelationships[0].type,
      value: mockRelationships[0].strength,
      title: mockRelationships[0].description,
    });
  });

  describe('relationship colors', () => {
    it('should apply correct colors for different relationship types', () => {
      const relationships = [
        { ...mockRelationships[0], type: 'ally' },
        { ...mockRelationships[0], type: 'mentor' },
        { ...mockRelationships[0], type: 'family' },
      ];

      render(
        <CharacterNetwork
          characters={mockCharacters}
          relationships={relationships}
        />
      );

      const edgesDataSet = (DataSet as jest.Mock).mock.calls[1][0];
      expect(edgesDataSet[0].color.color).toBe('#4CAF50'); // ally color
      expect(edgesDataSet[1].color.color).toBe('#2196F3'); // mentor color
      expect(edgesDataSet[2].color.color).toBe('#9C27B0'); // family color
    });

    it('should use neutral color for unknown relationship types', () => {
      const relationships = [
        { ...mockRelationships[0], type: 'unknown' },
      ];

      render(
        <CharacterNetwork
          characters={mockCharacters}
          relationships={relationships}
        />
      );

      const edgesDataSet = (DataSet as jest.Mock).mock.calls[1][0];
      expect(edgesDataSet[0].color.color).toBe('#9E9E9E'); // neutral color
    });
  });
}); 