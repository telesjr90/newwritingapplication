import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { SystemIntegration } from '../../components/SystemIntegration';
import { APIContext } from '../../contexts/APIContext';

describe('System Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should handle API errors gracefully', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('Network error'));
    
    render(
      <APIContext.Provider value={{ baseUrl: 'http://test.api' }}>
        <SystemIntegration />
      </APIContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/error occurred/i)).toBeInTheDocument();
    });
  });

  it('should retry failed requests', async () => {
    const mockFetch = vi.fn()
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ data: 'success' }) });
    
    global.fetch = mockFetch;

    render(
      <APIContext.Provider value={{ baseUrl: 'http://test.api' }}>
        <SystemIntegration />
      </APIContext.Provider>
    );

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(screen.getByText(/success/i)).toBeInTheDocument();
    });
  });
});
