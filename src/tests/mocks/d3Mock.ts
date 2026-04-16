const mockSelection = {
  attr: jest.fn().mockReturnThis(),
  style: jest.fn().mockReturnThis(),
  call: jest.fn().mockReturnThis(),
  on: jest.fn().mockReturnThis(),
  data: jest.fn().mockReturnThis(),
  enter: jest.fn().mockReturnThis(),
  append: jest.fn().mockReturnThis(),
  merge: jest.fn().mockReturnThis(),
  exit: jest.fn().mockReturnThis(),
  remove: jest.fn(),
  transition: jest.fn().mockReturnThis(),
  duration: jest.fn().mockReturnThis(),
};

const mockForceSimulation = {
  nodes: jest.fn().mockReturnThis(),
  force: jest.fn().mockReturnThis(),
  alpha: jest.fn().mockReturnThis(),
  restart: jest.fn(),
  stop: jest.fn(),
  on: jest.fn(),
};

const mockZoom = {
  scaleExtent: jest.fn().mockReturnThis(),
  on: jest.fn().mockReturnThis(),
  transform: jest.fn(),
};

const mockDrag = {
  on: jest.fn().mockReturnThis(),
};

export const select = jest.fn(() => mockSelection);
export const selectAll = jest.fn(() => mockSelection);
export const forceSimulation = jest.fn(() => mockForceSimulation);
export const forceManyBody = jest.fn();
export const forceCenter = jest.fn();
export const forceLink = jest.fn();
export const zoom = jest.fn(() => mockZoom);
export const drag = jest.fn(() => mockDrag);
export const zoomIdentity = { x: 0, y: 0, k: 1 };

// Scale functions
export const scaleLinear = jest.fn(() => (x: number) => x);
export const scaleOrdinal = jest.fn(() => (x: string) => x);

// Array helpers
export const min = jest.fn((arr: number[]) => Math.min(...arr));
export const max = jest.fn((arr: number[]) => Math.max(...arr));
export const extent = jest.fn((arr: number[]) => [min(arr), max(arr)]);

// Event helpers
export const event = null;
