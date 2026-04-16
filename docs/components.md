# Component Documentation

## Core Components

### TextEditor

The main editor component that handles text input, analysis, and state management.

#### Props

```typescript
interface TextEditorProps {
  projectId: string; // Unique identifier for the project
  initialContent?: string; // Initial content to load in the editor
  onContentChange?: (content: string) => void; // Called when content changes
  onWordCountChange?: (count: number) => void; // Called when word count updates
  onAnalysisComplete?: (result: AnalysisResult) => void; // Called when analysis completes
  isLoading?: boolean; // Controls loading state overlay
}
```

#### Usage

```tsx
<TextEditor
  projectId="project-123"
  initialContent="Initial text..."
  onContentChange={handleContentChange}
  onAnalysisComplete={handleAnalysisComplete}
/>
```

### TopBar

Main navigation and control bar at the top of the application.

#### Props

```typescript
interface TopBarProps {
  projectTitle: string; // Title of the current project
  onSave: () => void; // Handler for save action
  onSettings: () => void; // Handler for settings action
  onMenuToggle: () => void; // Handler for menu toggle
}
```

### StatusBar

Displays current status information and progress.

#### Props

```typescript
interface StatusBarProps {
  wordCount: number; // Current word count
  targetWordCount: number; // Target word count
  savingStatus: 'saved' | 'saving' | 'error'; // Current save status
  analysisStatus: 'idle' | 'analyzing' | 'complete' | 'error'; // Analysis status
}
```

## Common Components

### LoadingOverlay

A reusable overlay component for loading states.

#### Props

```typescript
interface LoadingOverlayProps {
  isLoading: boolean; // Whether to show the loading overlay
  message?: string; // Optional loading message
  children: ReactNode; // Content to render
}
```

### ErrorBoundary

Error boundary component for handling runtime errors.

#### Props

```typescript
interface Props {
  children: ReactNode; // Content to render
  fallback?: ReactNode; // Optional custom error UI
  onReset?: () => void; // Called when trying to recover from error
}
```

## Usage Guidelines

### Error Handling

Always wrap main content sections with ErrorBoundary:

```tsx
<ErrorBoundary>
  <MainContent />
</ErrorBoundary>
```

### Loading States

Use LoadingOverlay for async operations:

```tsx
<LoadingOverlay isLoading={isLoading} message="Processing...">
  <Content />
</LoadingOverlay>
```

### Status Updates

Use StatusBar to show progress and state:

```tsx
<StatusBar
  wordCount={currentWords}
  targetWordCount={targetWords}
  savingStatus="saved"
  analysisStatus="complete"
/>
```
