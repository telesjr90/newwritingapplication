import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { NotificationManager } from '../../utils/NotificationManager';
import { NotificationContext } from '../../contexts/NotificationContext';
import { NotificationComponent } from '../../components/NotificationComponent';

describe('Notification Integration Tests', () => {
  let notificationManager;

  beforeEach(() => {
    vi.clearAllMocks();
    notificationManager = new NotificationManager();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    notificationManager.dispose();
  });

  it('should show notification', async () => {
    const mockShow = vi.fn();
    
    render(
      <NotificationContext.Provider value={{ show: mockShow }}>
        <NotificationComponent />
      </NotificationContext.Provider>
    );

    const actionButton = screen.getByRole('button', { name: /trigger/i });
    fireEvent.click(actionButton);

    await waitFor(() => {
      expect(mockShow).toHaveBeenCalledWith(expect.any(Object));
      expect(screen.getByText(/notification/i)).toBeInTheDocument();
    });
  });

  it('should handle notification dismissal', async () => {
    const mockDismiss = vi.fn();
    const mockShow = vi.fn();
    
    render(
      <NotificationContext.Provider value={{ show: mockShow, dismiss: mockDismiss }}>
        <NotificationComponent />
      </NotificationContext.Provider>
    );

    const actionButton = screen.getByRole('button', { name: /trigger/i });
    fireEvent.click(actionButton);

    const dismissButton = await screen.findByRole('button', { name: /close/i });
    fireEvent.click(dismissButton);

    await waitFor(() => {
      expect(mockDismiss).toHaveBeenCalled();
      expect(screen.queryByText(/notification/i)).not.toBeInTheDocument();
    });
  });

  it('should auto-dismiss notifications', async () => {
    const mockShow = vi.fn();
    const mockDismiss = vi.fn();
    
    render(
      <NotificationContext.Provider value={{ show: mockShow, dismiss: mockDismiss }}>
        <NotificationComponent />
      </NotificationContext.Provider>
    );

    const actionButton = screen.getByRole('button', { name: /trigger/i });
    fireEvent.click(actionButton);

    await waitFor(() => {
      expect(mockShow).toHaveBeenCalled();
    });

    // Wait for auto-dismiss
    await new Promise(resolve => setTimeout(resolve, 5000));

    expect(mockDismiss).toHaveBeenCalled();
    expect(screen.queryByText(/notification/i)).not.toBeInTheDocument();
  });
});
