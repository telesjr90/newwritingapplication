import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { SyncComponent } from '../../components/SyncComponent';
import { SyncContext } from '../../contexts/SyncContext';

describe('Sync Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should sync data successfully', async () => {
    const mockSync = vi.fn().mockResolvedValue({ success: true });
    
    render(
      <SyncContext.Provider value={{ sync: mockSync }}>
        <SyncComponent />
      </SyncContext.Provider>
    );

    const syncButton = screen.getByRole('button', { name: /sync/i });
    fireEvent.click(syncButton);

    await waitFor(() => {
      expect(mockSync).toHaveBeenCalled();
      expect(screen.getByText(/sync successful/i)).toBeInTheDocument();
    });
  });

  it('should handle sync errors', async () => {
    const mockSync = vi.fn().mockRejectedValue(new Error('Sync failed'));
    
    render(
      <SyncContext.Provider value={{ sync: mockSync }}>
        <SyncComponent />
      </SyncContext.Provider>
    );

    const syncButton = screen.getByRole('button', { name: /sync/i });
    fireEvent.click(syncButton);

    await waitFor(() => {
      expect(mockSync).toHaveBeenCalled();
      expect(screen.getByText(/sync failed/i)).toBeInTheDocument();
    });
  });
});
