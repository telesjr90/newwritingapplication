import { act, fireEvent, render, screen } from '../utils/test-utils';
;
import '@testing-library/jest-dom';
import { FileUpload } from '../../components/FileUpload';

describe('FileUpload Component', () => {
  const mockOnUpload = jest.fn();
  
  beforeEach(() => {
    mockOnUpload.mockClear();
  });

  test('renders file upload component', () => {
    render(<FileUpload onUpload={mockOnUpload} />);
    expect(screen.getByTestId('file-upload')).toBeInTheDocument();
  });

  test('handles single file upload', async () => {
    render(<FileUpload onUpload={mockOnUpload} />);
    const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');
    
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
    });
    
    expect(mockOnUpload).toHaveBeenCalledWith([file]);
  });

  test('handles multiple file upload', async () => {
    render(<FileUpload onUpload={mockOnUpload} multiple />);
    const files = [
      new File(['content1'], 'test1.txt', { type: 'text/plain' }),
      new File(['content2'], 'test2.txt', { type: 'text/plain' })
    ];
    const input = screen.getByTestId('file-input');
    
    await act(async () => {
      fireEvent.change(input, { target: { files } });
    });
    
    expect(mockOnUpload).toHaveBeenCalledWith(files);
  });

  test('validates file size', async () => {
    render(<FileUpload onUpload={mockOnUpload} maxSize={1000} />);
    const largeFile = new File(['x'.repeat(2000)], 'large.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');
    
    await act(async () => {
      fireEvent.change(input, { target: { files: [largeFile] } });
    });
    
    expect(screen.getByText(/file size exceeds limit/i)).toBeInTheDocument();
    expect(mockOnUpload).not.toHaveBeenCalled();
  });

  test('validates file type', async () => {
    render(<FileUpload onUpload={mockOnUpload} allowedTypes={['.txt']} />);
    const invalidFile = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    const input = screen.getByTestId('file-input');
    
    await act(async () => {
      fireEvent.change(input, { target: { files: [invalidFile] } });
    });
    
    expect(screen.getByText(/invalid file type/i)).toBeInTheDocument();
    expect(mockOnUpload).not.toHaveBeenCalled();
  });

  test('handles upload errors', async () => {
    const mockError = new Error('Upload failed');
    const mockFailedUpload = jest.fn().mockRejectedValue(mockError);
    
    render(<FileUpload onUpload={mockFailedUpload} />);
    const file = new File(['content'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');
    
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
    });
    
    expect(screen.getByText(/upload failed/i)).toBeInTheDocument();
  });
}); 