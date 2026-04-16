import { fireEvent, render, screen } from 'utils/test-utils';
import React from 'react';
;
import { ThemeEvolution } from '../components/ThemeEvolution';

const mockThemeData = [
  {
    theme: 'Love',
    evolution: [
      { chapter: 1, strength: 0.2 },
      { chapter: 2, strength: 0.4 },
      { chapter: 3, strength: 0.8 }
    ]
  },
  {
    theme: 'Betrayal',
    evolution: [
      { chapter: 1, strength: 0.5 },
      { chapter: 2, strength: 0.7 },
      { chapter: 3, strength: 0.3 }
    ]
  }
];

describe('ThemeEvolution Component', () => {
  test('renders theme evolution visualization', () => {
    render(<ThemeEvolution themes={mockThemeData} />);

    expect(screen.getByTestId('theme-chart')).toBeInTheDocument();
    expect(screen.getByText('Love')).toBeInTheDocument();
    expect(screen.getByText('Betrayal')).toBeInTheDocument();
  });

  test('displays theme details on hover', () => {
    render(<ThemeEvolution themes={mockThemeData} />);

    const loveLine = screen.getByTestId('theme-line-Love');
    fireEvent.mouseEnter(loveLine);

    expect(screen.getByText('Theme: Love')).toBeInTheDocument();
    expect(screen.getByText('Strength: 0.8')).toBeInTheDocument();
  });

  test('handles theme selection', () => {
    const onSelect = jest.fn();
    render(<ThemeEvolution themes={mockThemeData} onSelectTheme={onSelect} />);

    const loveLine = screen.getByTestId('theme-line-Love');
    fireEvent.click(loveLine);

    expect(onSelect).toHaveBeenCalledWith(mockThemeData[0]);
  });

  test('updates chart when data changes', () => {
    const { rerender } = render(<ThemeEvolution themes={mockThemeData} />);

    const updatedThemeData = [
      ...mockThemeData,
      {
        theme: 'Redemption',
        evolution: [
          { chapter: 1, strength: 0.1 },
          { chapter: 2, strength: 0.3 },
          { chapter: 3, strength: 0.9 }
        ]
      }
    ];

    rerender(<ThemeEvolution themes={updatedThemeData} />);

    expect(screen.getByText('Redemption')).toBeInTheDocument();
  });

  test('handles chart controls', () => {
    render(<ThemeEvolution themes={mockThemeData} />);

    const smoothingToggle = screen.getByRole('checkbox', { name: /smooth lines/i });
    const normalizeToggle = screen.getByRole('checkbox', { name: /normalize/i });

    fireEvent.click(smoothingToggle);
    expect(screen.getByTestId('theme-chart')).toHaveAttribute('data-smoothing', 'true');

    fireEvent.click(normalizeToggle);
    expect(screen.getByTestId('theme-chart')).toHaveAttribute('data-normalize', 'true');
  });

  test('displays chapter markers', () => {
    render(<ThemeEvolution themes={mockThemeData} />);

    const markers = screen.getAllByRole('button', { name: /chapter/i });
    expect(markers).toHaveLength(3);
    expect(markers[0]).toHaveTextContent('Chapter 1');
    expect(markers[1]).toHaveTextContent('Chapter 2');
    expect(markers[2]).toHaveTextContent('Chapter 3');
  });

  test('handles theme filtering', () => {
    render(<ThemeEvolution themes={mockThemeData} />);

    const filterInput = screen.getByPlaceholderText(/filter themes/i);
    fireEvent.change(filterInput, { target: { value: 'love' } });

    expect(screen.getByText('Love')).toBeInTheDocument();
    expect(screen.queryByText('Betrayal')).not.toBeInTheDocument();
  });

  test('displays theme comparison view', () => {
    render(<ThemeEvolution themes={mockThemeData} />);

    const compareButton = screen.getByRole('button', { name: /compare themes/i });
    fireEvent.click(compareButton);

    const loveCheckbox = screen.getByRole('checkbox', { name: /love/i });
    const betrayalCheckbox = screen.getByRole('checkbox', { name: /betrayal/i });

    fireEvent.click(loveCheckbox);
    fireEvent.click(betrayalCheckbox);

    expect(screen.getByTestId('comparison-chart')).toBeInTheDocument();
    expect(screen.getByText('Theme Comparison')).toBeInTheDocument();
  });
}); 