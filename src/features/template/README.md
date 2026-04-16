# Feature Template

This directory serves as a template for creating new features in the application. It follows a standardized structure and includes all necessary components for a complete feature implementation.

## Directory Structure

```
template/
├── components/     # React components
├── hooks/         # Custom hooks
├── services/      # API services
├── store/         # Redux state management
├── types/         # TypeScript types
└── index.ts       # Feature exports
```

## Components

### TemplateComponent

A base component that demonstrates proper component structure, including:

- TypeScript props
- Error handling
- Loading states
- Children rendering
- Event handling

## Hooks

### useTemplate

A custom hook that demonstrates:

- Redux integration
- API calls
- Loading states
- Error handling
- Data caching

## Services

### templateService

An API service that shows:

- RESTful endpoints
- Error handling
- Type safety
- Response parsing
- HTTP methods

## State Management

### templateSlice

A Redux slice that includes:

- Actions
- Reducers
- Selectors
- Initial state
- Type safety

## Types

### Common Types

- TemplateItem
- TemplateProps
- TemplateState
- TemplateHookResult
- TemplateService
- TemplateResponse
- TemplateError

## Usage

1. Copy the template directory
2. Rename all occurrences of "template" to your feature name
3. Implement feature-specific logic
4. Update types and interfaces
5. Add to the root store

Example:

```typescript
// Copying template for a new "users" feature
cp -r src/features/template src/features/users

// Update names
sed -i 's/template/users/g' src/features/users/**/*
sed -i 's/Template/User/g' src/features/users/**/*

// Add to root store
// store/rootReducer.ts
import { usersReducer } from '../features/users';

export const rootReducer = combineReducers({
  users: usersReducer,
  // ... other reducers
});
```

## Best Practices

1. Keep components focused and small
2. Use TypeScript for type safety
3. Handle loading and error states
4. Write comprehensive tests
5. Document public APIs
6. Follow Redux best practices
7. Use proper error handling

## Testing

Create tests for:

- Components
- Hooks
- Services
- Redux logic

Example:

```typescript
// Component test
describe('TemplateComponent', () => {
  it('renders without crashing', () => {
    render(<TemplateComponent id="1" title="Test" />);
  });
});

// Hook test
describe('useTemplate', () => {
  it('fetches data on mount', async () => {
    const { result } = renderHook(() => useTemplate('1'));
    await waitFor(() => expect(result.current.data).toBeTruthy());
  });
});
```
