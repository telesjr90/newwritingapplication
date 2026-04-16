import { fireEvent, render, screen, waitFor } from '../../src/__tests__/utils/test-utils';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
;
import { SearchComponent } from '../../components/SearchComponent';
import { SearchContext } from '../../contexts/SearchContext';

describe('Search Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should perform search successfully', async () => {
    const mockSearch = vi.fn().mockResolvedValue([
      { id: 1, title: 'Result 1' },
      { id: 2, title: 'Result 2' }
    ]);
    
    render(
      <SearchContext.Provider value={{ search: mockSearch }}>
        <SearchComponent />
      </SearchContext.Provider>
    );

    const searchInput = screen.getByRole('textbox', { name: /search/i });
    const searchButton = screen.getByRole('button', { name: /search/i });

    fireEvent.change(searchInput, { target: { value: 'test query' } });
    fireEvent.click(searchButton);

    await waitFor(() => {
      expect(mockSearch).toHaveBeenCalledWith('test query');
      expect(screen.getByText('Result 1')).toBeInTheDocument();
      expect(screen.getByText('Result 2')).toBeInTheDocument();
    });
  });

  it('should handle search errors', async () => {
    const mockSearch = vi.fn().mockRejectedValue(new Error('Search failed'));
    
    render(
      <SearchContext.Provider value={{ search: mockSearch }}>
        <SearchComponent />
      </SearchContext.Provider>
    );

    const searchInput = screen.getByRole('textbox', { name: /search/i });
    const searchButton = screen.getByRole('button', { name: /search/i });

    fireEvent.change(searchInput, { target: { value: 'test query' } });
    fireEvent.click(searchButton);

    await waitFor(() => {
      expect(mockSearch).toHaveBeenCalledWith('test query');
      expect(screen.getByText(/search failed/i)).toBeInTheDocument();
    });
  });
});
