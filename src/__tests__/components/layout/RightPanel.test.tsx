import { render, screen } from '../core/test-utils';
import '@testing-library/jest-dom';
;
import { RightPanel } from '../../../components/layout/RightPanel';
import { AnalysisResults } from '../../../types/ui';

describe('RightPanel', () => {
  const mockAnalysisResults: AnalysisResults = {
    characters: [
      {
        id: '1',
        name: 'John',
        archetype: 'Protagonist',
        confidence: 0.85,
      },
      {
        id: '2',
        name: 'Sarah',
        archetype: 'Mentor',
        confidence: 0.75,
      },
    ],
    relationships: [
      {
        id: '1',
        character1: 'John',
        character2: 'Sarah',
        type: 'mentor',
        strength: 0.9,
      },
    ],
    themes: [
      {
        id: '1',
        name: 'Redemption',
        weight: 0.8,
      },
      {
        id: '2',
        name: 'Sacrifice',
        weight: 0.7,
      },
    ],
  };

  const defaultProps = {
    width: 300,
    analysisResults: mockAnalysisResults,
  };

  describe('loading state', () => {
    it('displays loading spinner when isLoading is true', () => {
      render(<RightPanel {...defaultProps} isLoading={true} />);
      expect(screen.getByText('Analyzing your story...')).toBeInTheDocument();
      const spinner = screen.getByRole('status', { hidden: true });
      expect(spinner).toHaveClass('animate-spin');
    });
  });

  describe('empty state', () => {
    it('displays empty state message when no analysis results', () => {
      render(<RightPanel width={300} />);
      expect(screen.getByText(/No analysis available/)).toBeInTheDocument();
    });
  });

  describe('characters section', () => {
    it('renders character list', () => {
      render(<RightPanel {...defaultProps} />);
      expect(screen.getByText('Characters')).toBeInTheDocument();
      expect(screen.getByText('John')).toBeInTheDocument();
      expect(screen.getByText('Sarah')).toBeInTheDocument();
    });

    it('displays character archetypes', () => {
      render(<RightPanel {...defaultProps} />);
      expect(screen.getByText('Protagonist')).toBeInTheDocument();
      expect(screen.getByText('Mentor')).toBeInTheDocument();
    });

    it('shows character confidence levels', () => {
      render(<RightPanel {...defaultProps} />);
      expect(screen.getByText('85%')).toBeInTheDocument();
      expect(screen.getByText('75%')).toBeInTheDocument();
    });
  });

  describe('relationships section', () => {
    it('renders relationship list', () => {
      render(<RightPanel {...defaultProps} />);
      expect(screen.getByText('Relationships')).toBeInTheDocument();
      expect(screen.getByText('John → Sarah')).toBeInTheDocument();
    });

    it('displays relationship types', () => {
      render(<RightPanel {...defaultProps} />);
      expect(screen.getByText('mentor')).toBeInTheDocument();
    });

    it('shows relationship strengths', () => {
      render(<RightPanel {...defaultProps} />);
      expect(screen.getByText('90%')).toBeInTheDocument();
    });
  });

  describe('themes section', () => {
    it('renders theme list', () => {
      render(<RightPanel {...defaultProps} />);
      expect(screen.getByText('Themes')).toBeInTheDocument();
      expect(screen.getByText('Redemption')).toBeInTheDocument();
      expect(screen.getByText('Sacrifice')).toBeInTheDocument();
    });

    it('shows theme weights', () => {
      render(<RightPanel {...defaultProps} />);
      expect(screen.getByText('80%')).toBeInTheDocument();
      expect(screen.getByText('70%')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has proper section headings', () => {
      render(<RightPanel {...defaultProps} />);
      expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Relationships' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Themes' })).toBeInTheDocument();
    });

    it('uses proper heading hierarchy', () => {
      render(<RightPanel {...defaultProps} />);
      const h2s = screen.getAllByRole('heading', { level: 2 });
      expect(h2s).toHaveLength(3); // Characters, Relationships, Themes
    });

    it('preserves custom className', () => {
      render(<RightPanel {...defaultProps} className="custom-class" />);
      const container = screen.getByText('Characters').closest('div');
      expect(container).toHaveClass('custom-class');
    });
  });

  describe('progress bars', () => {
    it('renders progress bars with correct widths', () => {
      render(<RightPanel {...defaultProps} />);

      // Character confidence bars
      const johnBar = screen.getByText('John')
        .closest('div')
        ?.querySelector('.bg-primary');
      const sarahBar = screen.getByText('Sarah')
        .closest('div')
        ?.querySelector('.bg-primary');

      expect(johnBar).toHaveStyle({ width: '85%' });
      expect(sarahBar).toHaveStyle({ width: '75%' });

      // Relationship strength bar
      const relationshipBar = screen.getByText('John → Sarah')
        .closest('div')
        ?.querySelector('.bg-primary');
      expect(relationshipBar).toHaveStyle({ width: '90%' });

      // Theme weight bars
      const redemptionBar = screen.getByText('Redemption')
        .closest('div')
        ?.querySelector('.bg-primary');
      const sacrificeBar = screen.getByText('Sacrifice')
        .closest('div')
        ?.querySelector('.bg-primary');

      expect(redemptionBar).toHaveStyle({ width: '80%' });
      expect(sacrificeBar).toHaveStyle({ width: '70%' });
    });
  });
});
