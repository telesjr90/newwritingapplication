import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { NarrativeManager } from '../../utils/NarrativeManager';
import { NarrativeContext } from '../../contexts/NarrativeContext';
import { NarrativeComponent } from '../../components/NarrativeComponent';

describe('Narrative Integration Tests', () => {
  let narrativeManager;

  beforeEach(() => {
    vi.clearAllMocks();
    narrativeManager = new NarrativeManager();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    narrativeManager.dispose();
  });

  it('should generate narrative', async () => {
    const mockGenerate = vi.fn().mockResolvedValue('Generated narrative');
    
    render(
      <NarrativeContext.Provider value={{ generate: mockGenerate }}>
        <NarrativeComponent />
      </NarrativeContext.Provider>
    );

    const generateButton = screen.getByRole('button', { name: /generate/i });
    fireEvent.click(generateButton);

    await waitFor(() => {
      expect(mockGenerate).toHaveBeenCalled();
      expect(screen.getByText('Generated narrative')).toBeInTheDocument();
    });
  });

  it('should handle generation errors', async () => {
    const mockGenerate = vi.fn().mockRejectedValue(new Error('Generation failed'));
    
    render(
      <NarrativeContext.Provider value={{ generate: mockGenerate }}>
        <NarrativeComponent />
      </NarrativeContext.Provider>
    );

    const generateButton = screen.getByRole('button', { name: /generate/i });
    fireEvent.click(generateButton);

    await waitFor(() => {
      expect(mockGenerate).toHaveBeenCalled();
      expect(screen.getByText(/generation failed/i)).toBeInTheDocument();
    });
  });

  it('should update narrative', async () => {
    const mockGenerate = vi.fn()
      .mockResolvedValueOnce('Initial narrative')
      .mockResolvedValueOnce('Updated narrative');
    
    render(
      <NarrativeContext.Provider value={{ generate: mockGenerate }}>
        <NarrativeComponent />
      </NarrativeContext.Provider>
    );

    const generateButton = screen.getByRole('button', { name: /generate/i });
    fireEvent.click(generateButton);

    await waitFor(() => {
      expect(screen.getByText('Initial narrative')).toBeInTheDocument();
    });

    const updateButton = screen.getByRole('button', { name: /update/i });
    fireEvent.click(updateButton);

    await waitFor(() => {
      expect(mockGenerate).toHaveBeenCalledTimes(2);
      expect(screen.getByText('Updated narrative')).toBeInTheDocument();
    });
  });
});
// Rest of the file... 
