# Test Utilities Documentation

## Overview

This document describes the test utilities available in our codebase, organized by domain. These utilities are designed to make testing React components, integration scenarios, and LLM features more efficient and consistent.

## Table of Contents

1. [Core Utilities](#core-utilities)
2. [UI Utilities](#ui-utilities)
3. [Integration Utilities](#integration-utilities)
4. [LLM Utilities](#llm-utilities)
5. [Type System](#type-system)

## Core Utilities

### Render Functions

```typescript
import { render, renderHook } from '@testing-library/react';

// Render a component with default test wrapper
const { container, user } = render(<MyComponent />);

// Render a hook with default test wrapper
const { result } = renderHook(() => useMyHook());
```

### Test Helper Functions

```typescript
// Create consistent test IDs
const buttonId = createTestId('submit', 'button'); // -> 'submit-button'

// Query elements by test ID
const element = await findByTestId('my-element');
const element = getByTestId('my-element');
const element = queryByTestId('my-element'); // Returns null if not found

// Setup user events
const user = setupUserEvent();
await user.click(button);

// Wait for loading states
await waitForLoadingToFinish();
```

### Mock Functions

```typescript
// Create typed mock functions
const mockHandler = createMock<(id: string) => void>();
const mockAsync = createAsyncMock<(data: any) => Promise<void>>();

// Use in components
<Button onClick={mockHandler} />;
```

### Async Utilities

```typescript
// Delay execution
await delay(1000); // Wait 1 second

// Wait for next tick/promises
await waitForNextTick();
await waitForPromises();

// Handle responses
const data = await waitForResponse(response);
```

### Mock Creation Utilities

```typescript
// Create common headers
const headers = createJsonHeaders(); // -> { 'Content-Type': 'application/json' }

// Create mock events
const d3Event = createMockD3Event('zoom', { scale: 2 });
const event = createMockEvent('click', { x: 100, y: 100 });
const keyEvent = createMockKeyboardEvent('Enter', 'Enter');

// Create mock responses
const errorResponse = createMockErrorResponse(404, 'Not Found');
const successResponse = createMockResponse({ data: 'success' });
```

## UI Utilities

### UI Render Functions

```typescript
import { renderWithUI, renderBase } from './ui/test-utils';

// Render with UI-specific options
const { container } = renderWithUI(<MyComponent />, {
  mockBrowserApis: true,
  mockWindowFunctions: true,
});

// Basic render without wrappers
const { container } = renderBase(<MyComponent />);
```

### Browser Mocks

```typescript
// Mock console methods
mockUIConsoleError();
mockUIConsoleWarn();

// Mock window functions
mockUIWindowFunctions(); // Mocks matchMedia, IntersectionObserver, ResizeObserver

// Mock fetch
mockUIFetch();

// Mock performance API
mockPerformanceAPIUI();
```

### UI Test Helpers

```typescript
// Wait for UI updates
await waitForUIResponse(100);
```

## Integration Utilities

### Integration Render Functions

```typescript
import {
  renderIntegration,
  IntegrationWrapper,
} from './integration/integration-setup';

// Render with integration setup
const { container } = renderIntegration(<MyComponent />, {
  initialRoute: '/dashboard',
  mockApis: true,
  mockAuth: true,
});

// Use wrapper directly
<IntegrationWrapper initialRoute="/dashboard">
  <MyComponent />
</IntegrationWrapper>;
```

## Type System

### Core Types

```typescript
// Render options
interface CustomRenderOptions {
  route?: string;
  initialState?: Record<string, unknown>;
  wrapper?: React.ComponentType<{ children: ReactNode }>;
}

// Render result with user events
interface CustomRenderResult extends RenderResult {
  user: UserEvent;
}

// Mock function typing
type MockedFunction<T extends (...args: any[]) => any> = MockInstance<
  Parameters<T>,
  ReturnType<T>
>;
```

### UI Types

```typescript
// UI test options
interface UITestOptions extends CustomRenderOptions {
  mockBrowserApis?: boolean;
  mockWindowFunctions?: boolean;
}

// Mock component type
type MockComponent = React.FC<{
  children?: ReactNode;
  [key: string]: any;
}> & {
  displayName: string;
};
```

### Integration Types

```typescript
// Integration test options
interface IntegrationTestOptions extends CustomRenderOptions {
  initialRoute?: string;
  mockApis?: boolean;
  mockAuth?: boolean;
}
```

## Best Practices

1. **Test IDs**:

   - Use `createTestId` for consistent test ID generation
   - Follow format: `{component}-{element}-{variant?}`

2. **Mocking**:

   - Use typed mocks with `createMock` and `createAsyncMock`
   - Mock browser APIs at the test suite level
   - Clean up mocks in afterEach/afterAll

3. **Rendering**:

   - Use `renderWithUI` for components with browser dependencies
   - Use `renderIntegration` for components requiring routing/auth
   - Use base `render` for simple component tests

4. **Async Testing**:

   - Use `waitForLoadingToFinish` for loading states
   - Use `waitForResponse` for API calls
   - Use `waitForUIResponse` for UI updates

5. **Type Safety**:
   - Always use typed mock functions
   - Leverage custom type interfaces for options
   - Use MockComponent type for component mocks

## Examples

### Component Test

```typescript
import { render, createTestId, waitForLoadingToFinish } from '../utils';

describe('MyComponent', () => {
  it('renders and handles interactions', async () => {
    const mockHandler = createMock<(id: string) => void>();

    const { getByTestId, user } = render(
      <MyComponent onAction={mockHandler} />
    );

    const button = getByTestId(createTestId('my-component', 'button'));
    await user.click(button);

    expect(mockHandler).toHaveBeenCalled();
  });
});
```

### Integration Test

```typescript
import { renderIntegration } from '../utils';

describe('MyFeature', () => {
  it('integrates with auth and routing', async () => {
    const { getByTestId } = renderIntegration(<MyFeature />, {
      initialRoute: '/dashboard',
      mockAuth: true,
    });

    await waitForLoadingToFinish();
    expect(getByTestId('dashboard')).toBeInTheDocument();
  });
});
```

### UI Test

```typescript
import { renderWithUI, mockUIWindowFunctions } from '../utils';

describe('MyUIComponent', () => {
  beforeAll(() => {
    mockUIWindowFunctions();
  });

  it('handles responsive behavior', async () => {
    const { container } = renderWithUI(<MyUIComponent />, {
      mockBrowserApis: true,
    });

    // Test responsive behavior
  });
});
```
