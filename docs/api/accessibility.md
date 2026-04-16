# Accessibility API Documentation

## Overview

The Accessibility Manager provides a comprehensive system for managing accessibility features in the Writing Assistant application. It handles keyboard navigation, focus management, ARIA attributes, and screen reader announcements.

## Key Features

- Keyboard navigation and shortcuts
- Focus management and history
- ARIA attribute management
- Screen reader announcements
- Configurable focus order

## API Reference

### AccessibilityManager

A singleton class that manages all accessibility features.

```typescript
class AccessibilityManager {
  static getInstance(): AccessibilityManager;
}
```

#### Initialization

The manager is automatically initialized when first accessed. It sets up keyboard listeners and default configurations.

```typescript
const manager = AccessibilityManager.getInstance();
```

### Keyboard Navigation

#### handleKeyboardNavigation

Handles keyboard events for navigation and shortcuts.

```typescript
handleKeyboardNavigation(event: KeyboardEvent): void
```

**Example:**

```typescript
// Automatically handles Tab navigation and keyboard shortcuts
document.addEventListener('keydown', e => manager.handleKeyboardNavigation(e));
```

### Focus Management

#### handleFocusChange

Manages focus changes and maintains focus history.

```typescript
handleFocusChange(event: FocusEvent): void
```

#### restoreLastFocus

Restores focus to the last focused element.

```typescript
restoreLastFocus(): void
```

**Example:**

```typescript
// After closing a modal
manager.restoreLastFocus();
```

### ARIA Support

#### updateAriaLabel

Updates ARIA label for a specific element.

```typescript
updateAriaLabel(key: string, label: string): void
```

#### getAriaLabel

Retrieves the ARIA label for a specific key.

```typescript
getAriaLabel(key: string): string
```

**Example:**

```typescript
manager.updateAriaLabel('editor', 'Story writing editor');
const label = manager.getAriaLabel('editor'); // Returns "Story writing editor"
```

### Screen Reader Announcements

#### announce

Makes an announcement to screen readers.

```typescript
announce(message: string, priority: 'polite' | 'assertive' = 'polite'): void
```

**Example:**

```typescript
// Polite announcement
manager.announce('Changes saved successfully');

// Assertive announcement for important updates
manager.announce('Error occurred', 'assertive');
```

### Configuration

#### addKeyboardShortcut

Adds a new keyboard shortcut.

```typescript
addKeyboardShortcut(shortcut: string, action: string): void
```

#### updateFocusOrder

Updates the tab navigation order.

```typescript
updateFocusOrder(order: string[]): void
```

**Example:**

```typescript
manager.addKeyboardShortcut('Ctrl+B', 'Toggle bold');
manager.updateFocusOrder(['[data-testid="editor"]', '[data-testid="toolbar"]']);
```

## Default Configuration

### ARIA Labels

```typescript
{
  editor: 'Story writing editor',
  characterPanel: 'Character analysis panel',
  suggestionPanel: 'Writing suggestions panel',
  goalPanel: 'Writing goals and progress panel'
}
```

### Keyboard Shortcuts

```typescript
{
  'Alt+1': 'Focus editor',
  'Alt+2': 'Focus character panel',
  'Alt+3': 'Focus suggestions',
  'Alt+4': 'Focus goals',
  'Ctrl+S': 'Save progress',
  'Ctrl+/': 'Toggle help menu'
}
```

### Focus Order

```typescript
[
  '[data-testid="writing-editor"]',
  '[data-testid="character-panel"]',
  '[data-testid="suggestions-panel"]',
  '[data-testid="goal-panel"]',
];
```

## Best Practices

1. **Keyboard Navigation**

   - Always ensure all interactive elements are keyboard accessible
   - Maintain a logical tab order
   - Provide keyboard shortcuts for common actions

2. **Focus Management**

   - Always manage focus when opening/closing modals
   - Restore focus after temporary interruptions
   - Maintain a predictable focus order

3. **ARIA Support**

   - Use descriptive ARIA labels
   - Update labels dynamically when content changes
   - Ensure all interactive elements have appropriate ARIA roles

4. **Screen Reader Support**
   - Use appropriate announcement priorities
   - Keep announcements concise and meaningful
   - Avoid redundant announcements

## Accessibility Requirements

The accessibility manager helps meet the following WCAG 2.1 requirements:

- **2.1.1 Keyboard** (Level A)

  - All functionality available through keyboard
  - Custom keyboard shortcuts for common actions

- **2.4.3 Focus Order** (Level A)

  - Logical and meaningful focus order
  - Focus management for modal dialogs

- **4.1.2 Name, Role, Value** (Level A)
  - ARIA labels for all interactive elements
  - Dynamic updates for changing content

## Integration Example

```typescript
// Initialize the manager
const accessibility = AccessibilityManager.getInstance();

// Set up custom keyboard shortcuts
accessibility.addKeyboardShortcut('Ctrl+E', 'Toggle editor mode');

// Update ARIA labels dynamically
accessibility.updateAriaLabel('editor', `Editor - ${documentName}`);

// Announce important changes
accessibility.announce('Document saved', 'polite');

// Manage focus for modals
function openModal() {
  modal.show();
  accessibility.updateFocusOrder([
    '[data-testid="modal-close"]',
    '[data-testid="modal-content"]',
  ]);
}

function closeModal() {
  modal.hide();
  accessibility.restoreLastFocus();
}
```
