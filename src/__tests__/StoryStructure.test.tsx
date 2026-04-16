import { StoryStructure } from '../components/StoryStructure';
import { fireEvent, render, screen } from './utils';
const mockStructureData = {
  acts: [
    {
      name: 'Act 1',
      scenes: [
        {
          id: 'scene1',
          title: 'Opening Scene',
          type: 'setup',
          intensity: 0.3,
          characters: ['Character A', 'Character B'],
          themes: ['Theme 1', 'Theme 2'],
        },
        {
          id: 'scene2',
          title: 'Inciting Incident',
          type: 'catalyst',
          intensity: 0.7,
          characters: ['Character A', 'Character C'],
          themes: ['Theme 2', 'Theme 3'],
        },
      ],
    },
    {
      name: 'Act 2',
      scenes: [
        {
          id: 'scene3',
          title: 'Rising Action',
          type: 'development',
          intensity: 0.5,
          characters: ['Character B', 'Character C'],
          themes: ['Theme 1', 'Theme 3'],
        },
      ],
    },
  ],
  plotPoints: [
    {
      id: 'pp1',
      name: 'Inciting Incident',
      position: 0.2,
      description: 'The event that sets the story in motion',
    },
    {
      id: 'pp2',
      name: 'Midpoint',
      position: 0.5,
      description: 'A major turning point in the story',
    },
  ],
};

describe('StoryStructure Component', () => {
  test('renders story structure visualization', () => {
    render(<StoryStructure structure={mockStructureData} />);

    expect(screen.getByTestId('structure-chart')).toBeInTheDocument();
    expect(screen.getByText('Act 1')).toBeInTheDocument();
    expect(screen.getByText('Act 2')).toBeInTheDocument();
  });

  test('displays scene details on hover', () => {
    render(<StoryStructure structure={mockStructureData} />);

    const scene = screen.getByTestId('scene-scene1');
    fireEvent.mouseEnter(scene);

    expect(screen.getByText('Opening Scene')).toBeInTheDocument();
    expect(screen.getByText('Type: setup')).toBeInTheDocument();
    expect(screen.getByText('Intensity: 0.3')).toBeInTheDocument();
  });

  test('handles scene selection', () => {
    const onSelect = jest.fn();
    render(
      <StoryStructure structure={mockStructureData} onSelectScene={onSelect} />
    );

    const scene = screen.getByTestId('scene-scene1');
    fireEvent.click(scene);

    expect(onSelect).toHaveBeenCalledWith(mockStructureData.acts[0].scenes[0]);
  });

  test('displays plot points', () => {
    render(<StoryStructure structure={mockStructureData} />);

    expect(screen.getByText('Inciting Incident')).toBeInTheDocument();
    expect(screen.getByText('Midpoint')).toBeInTheDocument();
  });

  test('handles plot point hover', () => {
    render(<StoryStructure structure={mockStructureData} />);

    const plotPoint = screen.getByTestId('plot-point-pp1');
    fireEvent.mouseEnter(plotPoint);

    expect(
      screen.getByText('The event that sets the story in motion')
    ).toBeInTheDocument();
  });

  test('toggles intensity visualization', () => {
    render(<StoryStructure structure={mockStructureData} />);

    const intensityToggle = screen.getByRole('checkbox', {
      name: /show intensity/i,
    });
    fireEvent.click(intensityToggle);

    expect(screen.getByTestId('structure-chart')).toHaveAttribute(
      'data-show-intensity',
      'true'
    );
  });

  test('filters scenes by character', () => {
    render(<StoryStructure structure={mockStructureData} />);

    const characterFilter = screen.getByPlaceholderText(/filter by character/i);
    fireEvent.change(characterFilter, { target: { value: 'Character A' } });

    expect(screen.getByTestId('scene-scene1')).toBeInTheDocument();
    expect(screen.getByTestId('scene-scene2')).toBeInTheDocument();
    expect(screen.queryByTestId('scene-scene3')).not.toBeInTheDocument();
  });

  test('filters scenes by theme', () => {
    render(<StoryStructure structure={mockStructureData} />);

    const themeFilter = screen.getByPlaceholderText(/filter by theme/i);
    fireEvent.change(themeFilter, { target: { value: 'Theme 1' } });

    expect(screen.getByTestId('scene-scene1')).toBeInTheDocument();
    expect(screen.queryByTestId('scene-scene2')).not.toBeInTheDocument();
    expect(screen.getByTestId('scene-scene3')).toBeInTheDocument();
  });

  test('handles zoom controls', () => {
    render(<StoryStructure structure={mockStructureData} />);

    const zoomInButton = screen.getByRole('button', { name: /zoom in/i });
    const zoomOutButton = screen.getByRole('button', { name: /zoom out/i });

    fireEvent.click(zoomInButton);
    expect(screen.getByTestId('structure-chart')).toHaveAttribute(
      'data-zoom-level',
      '1.2'
    );

    fireEvent.click(zoomOutButton);
    expect(screen.getByTestId('structure-chart')).toHaveAttribute(
      'data-zoom-level',
      '1'
    );
  });
});
