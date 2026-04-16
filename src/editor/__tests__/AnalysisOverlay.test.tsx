import { useAnalysisStore } from '@/store/analysisStore';
import { render, screen } from '@/test/utilities';
import { AnalysisOverlay } from '../AnalysisOverlay';

describe('AnalysisOverlay', () => {
  beforeEach(() => {
    useAnalysisStore.setState({
      analysisProgress: 0,
      analysisStatus: '',
    });
  });

  it('renders with initial progress', () => {
    render(<AnalysisOverlay />);
    expect(screen.getByText(/analyzing content/i)).toBeInTheDocument();
    expect(screen.getByText(/0% complete/i)).toBeInTheDocument();
  });

  it('updates progress display', () => {
    useAnalysisStore.setState({ analysisProgress: 45 });
    render(<AnalysisOverlay />);
    expect(screen.getByText(/45% complete/i)).toBeInTheDocument();
  });

  it('handles decimal progress values', () => {
    useAnalysisStore.setState({ analysisProgress: 33.333 });
    render(<AnalysisOverlay />);
    expect(screen.getByText(/33% complete/i)).toBeInTheDocument();
  });

  it('maintains accessibility attributes', () => {
    render(<AnalysisOverlay />);
    const overlay = screen.getByText(/analyzing content/i).parentElement;
    expect(overlay).toHaveAttribute('role', 'status');
    expect(overlay).toHaveAttribute('aria-live', 'polite');
  });
});
