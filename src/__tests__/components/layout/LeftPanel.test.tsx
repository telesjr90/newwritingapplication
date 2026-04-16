import { render, screen } from '../core/test-utils';
import '@testing-library/jest-dom';
;
import { LeftPanel } from '../../../components/layout/LeftPanel';

describe('LeftPanel', () => {
  const mockGoals = {
    dailyWordCount: {
      current: 500,
      target: 1000,
    },
    chapterProgress: {
      current: 3,
      total: 10,
    },
    writingTime: {
      minutes: 45,
      target: 120,
    },
    weeklyGoals: {
      completed: 2,
      total: 5,
    },
  };

  const mockQuickAccess = [
    {
      id: '1',
      title: 'Chapter 1',
      type: 'chapter',
      lastAccessed: new Date('2024-01-01'),
    },
    {
      id: '2',
      title: 'Hero Character',
      type: 'character',
      lastAccessed: new Date('2024-01-02'),
    },
    {
      id: '3',
      title: 'Plot Analysis',
      type: 'analysis',
      lastAccessed: new Date('2024-01-03'),
    },
  ];

  const defaultProps = {
    goals: mockGoals,
    quickAccess: mockQuickAccess,
  };

  it('renders progress section', () => {
    render(<LeftPanel {...defaultProps} />);
    expect(screen.getByText('Progress')).toBeInTheDocument();
  });

  describe('quick access section', () => {
    it('renders recent projects', () => {
      render(<LeftPanel {...defaultProps} />);
      expect(screen.getByText('Chapter 1')).toBeInTheDocument();
      expect(screen.getByText('Hero Character')).toBeInTheDocument();
    });

    it('displays project last modified dates', () => {
      render(<LeftPanel {...defaultProps} />);
      expect(screen.getByText('1/1/2024')).toBeInTheDocument();
      expect(screen.getByText('1/2/2024')).toBeInTheDocument();
    });

    it('renders favorites', () => {
      render(<LeftPanel {...defaultProps} />);
      expect(screen.getByText('Plot Analysis')).toBeInTheDocument();
    });

    it('displays favorite types', () => {
      render(<LeftPanel {...defaultProps} />);
      expect(screen.getByTestId('DescriptionIcon')).toBeInTheDocument();
      expect(screen.getByTestId('GroupIcon')).toBeInTheDocument();
      expect(screen.getByTestId('TimelineIcon')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has proper section headings', () => {
      render(<LeftPanel {...defaultProps} />);
      expect(
        screen.getByRole('heading', { name: 'Progress' })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('heading', { name: 'Quick Access' })
      ).toBeInTheDocument();
    });

    it('uses proper heading hierarchy', () => {
      render(<LeftPanel {...defaultProps} />);
      const headings = screen.getAllByRole('heading');
      headings.forEach(heading => {
        expect(heading).toHaveAttribute(
          'class',
          expect.stringContaining('MuiTypography-h6')
        );
      });
    });

    it('preserves custom className', () => {
      const customClass = 'custom-panel';
      render(<LeftPanel {...defaultProps} className={customClass} />);
      expect(screen.getByTestId('left-panel')).toHaveClass(customClass);
    });
  });
});
