import { ThemeProvider } from '@mui/material/styles';
import { render, RenderOptions, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactElement } from 'react';
import { theme } from '@/utils/theme';

// Wrapper component with all providers
const AllTheProviders = ({ children }: { children: ReactElement }) => {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
};

// Custom render function
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

// Mock D3 force simulation
const mockForceSimulation = () => ({
  nodes: jest.fn().mockReturnThis(),
  force: jest.fn().mockReturnThis(),
  alpha: jest.fn().mockReturnThis(),
  restart: jest.fn(),
  stop: jest.fn(),
  on: jest.fn(),
});

// Mock D3 zoom behavior
const mockZoom = () => ({
  scaleExtent: jest.fn().mockReturnThis(),
  on: jest.fn().mockReturnThis(),
  transform: jest.fn(),
});

// Mock D3 drag behavior
const mockDrag = () => ({
  on: jest.fn().mockReturnThis(),
});

// Mock D3 selection
const mockSelection = () => ({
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
});

// Helper to create test IDs
const createTestId = (base: string, suffix?: string) =>
  suffix ? `${base}-${suffix}` : base;

// Helper to wait for element to be removed
const waitForElementToBeRemoved = async (element: Element | null) => {
  if (!element) {return;}
  await waitFor(() => {
    expect(element).not.toBeInTheDocument();
  });
};

// Helper to simulate user interactions
const user = userEvent.setup();

// Helper to create mock components
const createMockComponent = (displayName: string) => {
  const MockComponent = ({ children, ...props }: any) => (
    <div data-testid={`mock-${displayName.toLowerCase()}`} {...props}>
      {children}
    </div>
  );
  MockComponent.displayName = displayName;
  return MockComponent;
};

// Helper to mock component modules
const mockComponent = (path: string, displayName: string) => {
  const MockComp = createMockComponent(displayName);
  jest.mock(path, () => MockComp);
  return MockComp;
};

// Helper to create mock promises
const createMockPromise = () => {
  let resolve: (value: any) => void;
  let reject: (reason?: any) => void;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve: resolve!, reject: reject! };
};

// Helper to mock ResizeObserver
const mockResizeObserver = () => {
  const mock = jest.fn();
  window.ResizeObserver = jest.fn().mockImplementation(() => ({
    observe: mock,
    unobserve: jest.fn(),
    disconnect: jest.fn(),
  }));
  return mock;
};

// Helper to mock IntersectionObserver
const mockIntersectionObserver = () => {
  const mock = jest.fn();
  window.IntersectionObserver = jest.fn().mockImplementation(() => ({
    observe: mock,
    unobserve: jest.fn(),
    disconnect: jest.fn(),
    root: null,
    rootMargin: '',
    thresholds: [],
    takeRecords: () => [],
  }));
  return mock;
};

export * from '@testing-library/react';
export {
  createMockComponent,
  createMockPromise,
  createTestId,
  mockComponent,
  mockDrag,
  mockForceSimulation,
  mockIntersectionObserver,
  mockResizeObserver,
  mockSelection,
  mockZoom,
  customRender as render,
  user,
  waitForElementToBeRemoved,
};
