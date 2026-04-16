import { render, screen } from '@/test/utilities';
import { EditorLoadingIndicator } from '../EditorLoadingIndicator';

describe('EditorLoadingIndicator', () => {
  it('renders loading spinner', () => {
    render(<EditorLoadingIndicator />);
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('renders with correct styling', () => {
    render(<EditorLoadingIndicator />);
    const container = screen.getByTestId('editor-loading');
    expect(container).toHaveClass('flex items-center justify-center h-full');
  });

  it('maintains accessibility', () => {
    render(<EditorLoadingIndicator />);
    const spinner = screen.getByRole('progressbar');
    expect(spinner).toHaveAttribute('aria-label', 'Loading editor');
  });
});
