import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { DomainAnalysisPage } from '../../pages/DomainAnalysisPage';

// Mock the container component
vi.mock('../../containers/DomainAnalysisContainer', () => ({
  DomainAnalysisContainer: ({ initialData }: any) => (
    <div data-testid="mock-container">
      Domain Count: {initialData.domains.length}
    </div>
  )
}));

describe('DomainAnalysisPage', () => {
  const createFile = (content: any) => {
    return new File(
      [JSON.stringify(content)],
      'analysis-data.json',
      { type: 'application/json' }
    );
  };

  const validData = {
    domains: [
      {
        id: 'domain1',
        name: 'Test Domain',
        type: 'entity',
        attributes: { complexity: 0.5 }
      }
    ],
    processes: [],
    processEdges: [],
    beliefs: [],
    beliefEdges: []
  };

  it('renders upload section initially', () => {
    render(<DomainAnalysisPage />);
    
    expect(screen.getByText('Domain Analysis Dashboard')).toBeInTheDocument();
    expect(screen.getByText(/Upload your domain data/)).toBeInTheDocument();
  });

  it('handles valid file upload', async () => {
    render(<DomainAnalysisPage />);
    
    const file = createFile(validData);
    const input = screen.getByLabelText(/upload/i);
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.getByTestId('mock-container')).toBeInTheDocument();
      expect(screen.getByText('Domain Count: 1')).toBeInTheDocument();
    });
  });

  it('shows error for invalid file format', async () => {
    render(<DomainAnalysisPage />);
    
    const invalidData = { notDomains: [] };
    const file = createFile(invalidData);
    const input = screen.getByLabelText(/upload/i);
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.getByText(/Invalid data format/)).toBeInTheDocument();
    });
  });

  it('shows error for invalid domain data', async () => {
    render(<DomainAnalysisPage />);
    
    const invalidData = {
      domains: [{ invalid: 'data' }]
    };
    const file = createFile(invalidData);
    const input = screen.getByLabelText(/upload/i);
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.getByText(/Invalid domain data/)).toBeInTheDocument();
    });
  });

  it('handles file read error', async () => {
    render(<DomainAnalysisPage />);
    
    const file = new File(['invalid json'], 'test.json', { type: 'application/json' });
    const input = screen.getByLabelText(/upload/i);
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to parse file/)).toBeInTheDocument();
    });
  });

  it('clears error when valid file is uploaded', async () => {
    render(<DomainAnalysisPage />);
    
    // First upload invalid file
    const invalidFile = createFile({ notDomains: [] });
    const input = screen.getByLabelText(/upload/i);
    
    fireEvent.change(input, { target: { files: [invalidFile] } });
    
    await waitFor(() => {
      expect(screen.getByText(/Invalid data format/)).toBeInTheDocument();
    });

    // Then upload valid file
    const validFile = createFile(validData);
    fireEvent.change(input, { target: { files: [validFile] } });
    
    await waitFor(() => {
      expect(screen.queryByText(/Invalid data format/)).not.toBeInTheDocument();
      expect(screen.getByTestId('mock-container')).toBeInTheDocument();
    });
  });
}); 