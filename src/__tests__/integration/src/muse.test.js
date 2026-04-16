import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { MuseManager } from '../../utils/MuseManager';
import { MuseContext } from '../../contexts/MuseContext';
import { MuseComponent } from '../../components/MuseComponent';

describe('Muse Integration Tests', () => {
  let museManager;

  beforeEach(() => {
    vi.clearAllMocks();
    museManager = new MuseManager();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    museManager.dispose();
  });

  it('should generate inspiration', async () => {
    const mockInspire = vi.fn().mockResolvedValue('Inspired idea');
    
    render(
      <MuseContext.Provider value={{ inspire: mockInspire }}>
        <MuseComponent />
      </MuseContext.Provider>
    );

    const inspireButton = screen.getByRole('button', { name: /inspire/i });
    fireEvent.click(inspireButton);

    await waitFor(() => {
      expect(mockInspire).toHaveBeenCalled();
      expect(screen.getByText('Inspired idea')).toBeInTheDocument();
    });
  });

  it('should handle inspiration errors', async () => {
    const mockInspire = vi.fn().mockRejectedValue(new Error('Inspiration failed'));
    
    render(
      <MuseContext.Provider value={{ inspire: mockInspire }}>
        <MuseComponent />
      </MuseContext.Provider>
    );

    const inspireButton = screen.getByRole('button', { name: /inspire/i });
    fireEvent.click(inspireButton);

    await waitFor(() => {
      expect(mockInspire).toHaveBeenCalled();
      expect(screen.getByText(/inspiration failed/i)).toBeInTheDocument();
    });
  });

  it('should refine inspiration', async () => {
    const mockInspire = vi.fn()
      .mockResolvedValueOnce('Initial idea')
      .mockResolvedValueOnce('Refined idea');
    
    render(
      <MuseContext.Provider value={{ inspire: mockInspire }}>
        <MuseComponent />
      </MuseContext.Provider>
    );

    const inspireButton = screen.getByRole('button', { name: /inspire/i });
    fireEvent.click(inspireButton);

    await waitFor(() => {
      expect(screen.getByText('Initial idea')).toBeInTheDocument();
    });

    const refineButton = screen.getByRole('button', { name: /refine/i });
    fireEvent.click(refineButton);

    await waitFor(() => {
      expect(mockInspire).toHaveBeenCalledTimes(2);
      expect(screen.getByText('Refined idea')).toBeInTheDocument();
    });
  });
});
