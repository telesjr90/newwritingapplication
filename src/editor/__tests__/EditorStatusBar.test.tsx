import { useAnalysisStore } from '@/store/analysisStore';
import { render, screen } from '@/test/utilities';
import { EditorStatusBar } from '../EditorStatusBar';

describe('EditorStatusBar', () => {
  const defaultProps = {
    wordCount: 100,
    readingTime: 5,
    isAnalyzing: false,
  };

  beforeEach(() => {
    useAnalysisStore.setState({
      analysisStatus: '',
    });
  });

  it('renders word count and reading time', () => {
    render(<EditorStatusBar {...defaultProps} />);
    expect(screen.getByText(/words: 100/i)).toBeInTheDocument();
    expect(screen.getByText(/reading time: 5 min/i)).toBeInTheDocument();
  });

  it('shows analysis status when analyzing', () => {
    useAnalysisStore.setState({
      analysisStatus: 'Processing chapter analysis',
    });
    render(<EditorStatusBar {...defaultProps} isAnalyzing={true} />);
    expect(
      screen.getByText(/processing chapter analysis/i)
    ).toBeInTheDocument();
  });

  it('does not show analysis status when not analyzing', () => {
    useAnalysisStore.setState({
      analysisStatus: 'Processing chapter analysis',
    });
    render(<EditorStatusBar {...defaultProps} isAnalyzing={false} />);
    expect(
      screen.queryByText(/processing chapter analysis/i)
    ).not.toBeInTheDocument();
  });
});
