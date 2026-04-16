import { fireEvent, render, screen, waitFor } from 'utils/test-utils';
import React from 'react';
;
;
import userEvent from 'utils/test-utils';
import { FileUpload } from '../components/FileUpload';

describe('FileUpload Component', () => {
  beforeEach(() => {
    // Mock window.URL.createObjectURL
    window.URL.createObjectURL = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders file upload component', () => {
    render(<FileUpload onUpload={jest.fn()} />);
    expect(screen.getByText(/upload/i)).toBeInTheDocument();
  });

  test('handles single file upload', async () => {
    const onUpload = jest.fn();
    render(<FileUpload onUpload={onUpload} />);

    const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/choose file/i);

    await userEvent.upload(input, file);

    expect(onUpload).toHaveBeenCalledWith([file]);
  });

  test('handles multiple file upload', async () => {
    const onUpload = jest.fn();
    render(<FileUpload onUpload={onUpload} multiple />);

    const files = [
      new File(['test1'], 'test1.txt', { type: 'text/plain' }),
      new File(['test2'], 'test2.txt', { type: 'text/plain' })
    ];
    const input = screen.getByLabelText(/choose file/i);

    await userEvent.upload(input, files);

    expect(onUpload).toHaveBeenCalledWith(files);
  });

  test('validates file size', async () => {
    const onUpload = jest.fn();
    render(<FileUpload onUpload={onUpload} maxSize={1000} />);

    const largeFile = new File(['x'.repeat(2000)], 'large.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/choose file/i);

    await userEvent.upload(input, largeFile);

    expect(screen.getByText(/file size exceeds/i)).toBeInTheDocument();
    expect(onUpload).not.toHaveBeenCalled();
  });

  test('validates file type', async () => {
    const onUpload = jest.fn();
    render(<FileUpload onUpload={onUpload} accept=".txt" />);

    const invalidFile = new File(['test'], 'test.pdf', { type: 'application/pdf' });
    const input = screen.getByLabelText(/choose file/i);

    await userEvent.upload(input, invalidFile);

    expect(screen.getByText(/invalid file type/i)).toBeInTheDocument();
    expect(onUpload).not.toHaveBeenCalled();
  });

  test('handles upload errors gracefully', async () => {
    const onUpload = jest.fn().mockRejectedValue(new Error('Upload failed'));
    render(<FileUpload onUpload={onUpload} />);

    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByLabelText(/choose file/i);

    await userEvent.upload(input, file);

    await waitFor(() => {
      expect(screen.getByText(/upload failed/i)).toBeInTheDocument();
    });
  });
}); 