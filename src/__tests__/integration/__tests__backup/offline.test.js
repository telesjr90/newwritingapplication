import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { OfflineManager } from '../../utils/OfflineManager';
import { OfflineContext } from '../../contexts/OfflineContext';
import { OfflineComponent } from '../../components/OfflineComponent';

describe('Offline Integration Tests', () => {
  let offlineManager;

  beforeEach(() => {
    vi.clearAllMocks();
    offlineManager = new OfflineManager();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    offlineManager.dispose();
  });

  it('should detect offline status', async () => {
    const mockIsOnline = vi.fn().mockReturnValue(false);
    
    render(
      <OfflineContext.Provider value={{ isOnline: mockIsOnline }}>
        <OfflineComponent />
      </OfflineContext.Provider>
    );

    await waitFor(() => {
      expect(mockIsOnline).toHaveBeenCalled();
      expect(screen.getByText(/offline mode/i)).toBeInTheDocument();
    });
  });

  it('should queue operations when offline', async () => {
    const mockQueue = vi.fn();
    const mockIsOnline = vi.fn().mockReturnValue(false);
    
    render(
      <OfflineContext.Provider value={{ isOnline: mockIsOnline, queueOperation: mockQueue }}>
        <OfflineComponent />
      </OfflineContext.Provider>
    );

    const actionButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(actionButton);

    await waitFor(() => {
      expect(mockQueue).toHaveBeenCalledWith(expect.any(Object));
      expect(screen.getByText(/queued for sync/i)).toBeInTheDocument();
    });
  });

  it('should sync when back online', async () => {
    const mockSync = vi.fn().mockResolvedValue({ success: true });
    const mockIsOnline = vi.fn()
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);
    
    render(
      <OfflineContext.Provider value={{ isOnline: mockIsOnline, sync: mockSync }}>
        <OfflineComponent />
      </OfflineContext.Provider>
    );

    // Trigger online event
    window.dispatchEvent(new Event('online'));

    await waitFor(() => {
      expect(mockSync).toHaveBeenCalled();
      expect(screen.getByText(/sync complete/i)).toBeInTheDocument();
    });
  });
});
