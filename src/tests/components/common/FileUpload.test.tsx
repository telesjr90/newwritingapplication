import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { FileUpload } from '../../../components/common/FileUpload';

describe('FileUpload', () => {
  const mockOnFileUpload = vi.fn();

  beforeEach(() => {
    mockOnFileUpload.mockClear();
  });

  it('renders upload area', () => {
    render(<FileUpload onFileUpload={mockOnFileUpload} />);
    
    expect(screen.getByText(/Drop files to upload/)).toBeInTheDocument();
    expect(screen.getByText(/browse/)).toBeInTheDocument();
  });

  it('handles file selection through input', () => {
    render(<FileUpload onFileUpload={mockOnFileUpload} />);
    
    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/upload/i);
    
    fireEvent.change(input, { target: { files: [file] } });
    
    expect(mockOnFileUpload).toHaveBeenCalledWith(file);
  });

  it('handles file drop', () => {
    render(<FileUpload onFileUpload={mockOnFileUpload} />);
    
    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const dropArea = screen.getByText(/Drop files to upload/);
    
    fireEvent.drop(dropArea, {
      dataTransfer: {
        files: [file]
      }
    });
    
    expect(mockOnFileUpload).toHaveBeenCalledWith(file);
  });

  it('prevents default drag over behavior', () => {
    render(<FileUpload onFileUpload={mockOnFileUpload} />);
    
    const dropArea = screen.getByText(/Drop files to upload/);
    const dragOverEvent = createEvent.dragOver(dropArea);
    const preventDefaultSpy = vi.spyOn(dragOverEvent, 'preventDefault');
    
    fireEvent(dropArea, dragOverEvent);
    
    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('accepts custom file types', () => {
    render(<FileUpload onFileUpload={mockOnFileUpload} accept=".json" />);
    
    const input = screen.getByLabelText(/upload/i);
    expect(input).toHaveAttribute('accept', '.json');
  });

  it('applies custom className', () => {
    const { container } = render(
      <FileUpload onFileUpload={mockOnFileUpload} className="custom-class" />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });
}); 