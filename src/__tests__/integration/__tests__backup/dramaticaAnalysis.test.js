import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { DramaticaAnalyzer } from '../../utils/DramaticaAnalyzer';
import { DramaticaContext } from '../../contexts/DramaticaContext';
import { DramaticaComponent } from '../../components/DramaticaComponent';

describe('Dramatica Analysis Integration Tests', () => {
  let analyzer;

  beforeEach(() => {
    vi.clearAllMocks();
    analyzer = new DramaticaAnalyzer();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    analyzer.dispose();
  });

  it('should perform analysis', async () => {
    const mockAnalyze = vi.fn().mockResolvedValue({
      throughline: 'Main Character',
      signposts: ['Situation', 'Activity', 'Manipulation', 'Fixed Attitude'],
      elements: ['Knowledge', 'Thought', 'Ability', 'Desire']
    });
    
    render(
      <DramaticaContext.Provider value={{ analyze: mockAnalyze }}>
        <DramaticaComponent />
      </DramaticaContext.Provider>
    );

    const analyzeButton = screen.getByRole('button', { name: /analyze/i });
    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(mockAnalyze).toHaveBeenCalled();
      expect(screen.getByText('Main Character')).toBeInTheDocument();
      expect(screen.getByText('Situation')).toBeInTheDocument();
    });
  });

  it('should handle analysis errors', async () => {
    const mockAnalyze = vi.fn().mockRejectedValue(new Error('Analysis failed'));
    
    render(
      <DramaticaContext.Provider value={{ analyze: mockAnalyze }}>
        <DramaticaComponent />
      </DramaticaContext.Provider>
    );

    const analyzeButton = screen.getByRole('button', { name: /analyze/i });
    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(mockAnalyze).toHaveBeenCalled();
      expect(screen.getByText(/analysis failed/i)).toBeInTheDocument();
    });
  });

  it('should update analysis results', async () => {
    const mockAnalyze = vi.fn()
      .mockResolvedValueOnce({
        throughline: 'Main Character',
        signposts: ['Situation'],
        elements: ['Knowledge']
      })
      .mockResolvedValueOnce({
        throughline: 'Impact Character',
        signposts: ['Activity'],
        elements: ['Thought']
      });
    
    render(
      <DramaticaContext.Provider value={{ analyze: mockAnalyze }}>
        <DramaticaComponent />
      </DramaticaContext.Provider>
    );

    const analyzeButton = screen.getByRole('button', { name: /analyze/i });
    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(screen.getByText('Main Character')).toBeInTheDocument();
    });

    const updateButton = screen.getByRole('button', { name: /update/i });
    fireEvent.click(updateButton);

    await waitFor(() => {
      expect(mockAnalyze).toHaveBeenCalledTimes(2);
      expect(screen.getByText('Impact Character')).toBeInTheDocument();
    });
  });
});
