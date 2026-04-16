import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Network3D } from '../../components/visualization/Network3D';
import { Theme } from '@mui/material';
import { useTheme } from '@mui/material/styles';

// Mock the useTheme hook
jest.mock('@mui/material/styles', () => ({
  useTheme: jest.fn(),
}));

describe('Network3D', () => {
  const mockTheme = {
    palette: {
      primary: { main: '#1976d2' },
      error: { main: '#d32f2f' },
      secondary: { main: '#9c27b0' },
      grey: { 500: '#9e9e9e' },
      success: { main: '#2e7d32' },
      info: { main: '#0288d1' }
    }
  } as Theme;

  beforeEach(() => {
    (useTheme as jest.Mock).mockReturnValue(mockTheme);
  });

  const mockNodes = [
    { id: '1', name: 'Node 1', group: 'protagonist', importance: 1 },
    { id: '2', name: 'Node 2', group: 'antagonist', importance: 0.8 },
    { id: '3', name: 'Node 3', group: 'supporting', importance: 0.6 }
  ];

  const mockLinks = [
    { source: '1', target: '2', type: 'strong', strength: 1, value: 1 },
    { source: '2', target: '3', type: 'conflict', strength: 0.8, value: 0.8 }
  ];

  it('renders without crashing', () => {
    render(
      <Network3D
        nodes={mockNodes}
        links={mockLinks}
        onNodeClick={() => {}}
        onLinkClick={() => {}}
      />
    );
    expect(screen.getByTestId('network-3d')).toBeInTheDocument();
  });

  it('handles node clicks', () => {
    const handleNodeClick = jest.fn();
    render(
      <Network3D
        nodes={mockNodes}
        links={mockLinks}
        onNodeClick={handleNodeClick}
        onLinkClick={() => {}}
      />
    );

    const node = screen.getByTestId('node-1');
    fireEvent.click(node);
    expect(handleNodeClick).toHaveBeenCalledWith(mockNodes[0]);
  });

  it('handles link clicks', () => {
    const handleLinkClick = jest.fn();
    render(
      <Network3D
        nodes={mockNodes}
        links={mockLinks}
        onNodeClick={() => {}}
        onLinkClick={handleLinkClick}
      />
    );

    const link = screen.getByTestId('link-1-2');
    fireEvent.click(link);
    expect(handleLinkClick).toHaveBeenCalledWith(mockLinks[0]);
  });

  it('applies correct colors based on node groups', () => {
    render(
      <Network3D
        nodes={mockNodes}
        links={mockLinks}
        onNodeClick={() => {}}
        onLinkClick={() => {}}
      />
    );

    const protagonistNode = screen.getByTestId('node-1');
    const antagonistNode = screen.getByTestId('node-2');
    const supportingNode = screen.getByTestId('node-3');

    expect(protagonistNode).toHaveStyle({ color: mockTheme.palette.primary.main });
    expect(antagonistNode).toHaveStyle({ color: mockTheme.palette.error.main });
    expect(supportingNode).toHaveStyle({ color: mockTheme.palette.secondary.main });
  });

  it('applies correct colors based on link types', () => {
    render(
      <Network3D
        nodes={mockNodes}
        links={mockLinks}
        onNodeClick={() => {}}
        onLinkClick={() => {}}
      />
    );

    const strongLink = screen.getByTestId('link-1-2');
    const conflictLink = screen.getByTestId('link-2-3');

    expect(strongLink).toHaveStyle({ color: mockTheme.palette.success.main });
    expect(conflictLink).toHaveStyle({ color: mockTheme.palette.error.main });
  });

  it('updates when nodes or links change', () => {
    const { rerender } = render(
      <Network3D
        nodes={mockNodes}
        links={mockLinks}
        onNodeClick={() => {}}
        onLinkClick={() => {}}
      />
    );

    const updatedNodes = [
      ...mockNodes,
      { id: '4', name: 'Node 4', group: 'minor', importance: 0.4 }
    ];

    rerender(
      <Network3D
        nodes={updatedNodes}
        links={mockLinks}
        onNodeClick={() => {}}
        onLinkClick={() => {}}
      />
    );

    expect(screen.getByTestId('node-4')).toBeInTheDocument();
  });

  it('handles performance monitoring', () => {
    const mockPerformanceNow = jest.spyOn(performance, 'now');
    const mockObserve = jest.spyOn(metrics.analysisProcessingTime, 'observe');

    render(
      <Network3D
        nodes={mockNodes}
        links={mockLinks}
        onNodeClick={() => {}}
        onLinkClick={() => {}}
      />
    );

    expect(mockPerformanceNow).toHaveBeenCalled();
    expect(mockObserve).toHaveBeenCalledWith(
      { type: 'network_3d_render' },
      expect.any(Number)
    );
  });
}); 