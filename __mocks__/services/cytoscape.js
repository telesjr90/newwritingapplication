import { vi } from 'vitest';

const mockCytoscape = vi.fn().mockImplementation(() => ({
  add: vi.fn(),
  remove: vi.fn(),
  elements: vi.fn(),
  style: vi.fn(),
  layout: vi.fn().mockReturnValue({
    run: vi.fn(),
  }),
  center: vi.fn(),
  fit: vi.fn(),
  zoom: vi.fn(),
  pan: vi.fn(),
  on: vi.fn(),
  off: vi.fn(),
}));

export default mockCytoscape;
