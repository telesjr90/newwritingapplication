# Styling Guide

## Overview
The Writing Assistant UI uses a modern, clean design system with consistent spacing, colors, and interactions. All styles are defined in `src/styles/writing.css`.

## Color Palette

### Primary Colors
```css
--primary-blue: #3b82f6;     /* Primary actions, links */
--primary-hover: #2563eb;    /* Hover states */
--primary-focus: #1d4ed8;    /* Focus states */
```

### Secondary Colors
```css
--success-green: #059669;    /* Success states */
--warning-amber: #f59e0b;    /* Warning states */
--error-red: #ef4444;        /* Error states */
```

### Neutral Colors
```css
--text-primary: #1f2937;     /* Primary text */
--text-secondary: #6b7280;   /* Secondary text */
--border-color: #e5e7eb;     /* Borders */
--background: #ffffff;       /* Background */
```

## Typography

### Font Families
```css
--font-sans: ui-sans-serif, system-ui, -apple-system, sans-serif;
--font-mono: ui-monospace, monospace;
```

### Font Sizes
```css
--text-xs: 0.75rem;      /* 12px */
--text-sm: 0.875rem;     /* 14px */
--text-base: 1rem;       /* 16px */
--text-lg: 1.125rem;     /* 18px */
--text-xl: 1.25rem;      /* 20px */
```

## Layout

### Container
```css
.writing-mode-container {
  display: flex;
  height: 100%;
  gap: 1rem;
}
```

### Writing Area
```css
.writing-area {
  flex: 1;
  min-width: 0;
}
```

### Sidebar
```css
.writing-sidebar {
  width: 320px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
```

## Components

### Text Highlighter
```css
.text-highlighter {
  height: 100%;
  background-color: var(--background);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  overflow: hidden;
}

.text-highlighter .editor {
  height: 100%;
  padding: 1rem;
  outline: none;
  font-size: var(--text-base);
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-y: auto;
}

.text-highlighter .highlight {
  cursor: pointer;
  border-radius: 0.25rem;
  padding: 0.125rem 0;
}

/* Highlight types */
.highlight.info {
  background-color: rgba(59, 130, 246, 0.1);
  border-bottom: 2px solid var(--primary-blue);
}

.highlight.warning {
  background-color: rgba(245, 158, 11, 0.1);
  border-bottom: 2px solid var(--warning-amber);
}

.highlight.error {
  background-color: rgba(239, 68, 68, 0.1);
  border-bottom: 2px solid var(--error-red);
}
```

### Metrics Panel
```css
.readability-metrics-panel {
  background-color: var(--background);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  padding: 1rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.metric-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
```

### Level Indicator
```css
.writing-level-indicator {
  background-color: var(--background);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  padding: 1rem;
}

.level-badge {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-bar {
  height: 0.5rem;
  background-color: #f3f4f6;
  border-radius: 0.25rem;
  overflow: hidden;
}
```

### Suggestion Panel
```css
.suggestion-panel {
  background-color: var(--background);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  padding: 1rem;
}

.suggestion-item {
  border: 1px solid var(--border-color);
  border-radius: 0.375rem;
  padding: 1rem;
}

.suggestion-actions {
  display: flex;
  gap: 0.5rem;
}
```

## Interactive Elements

### Buttons
```css
.button {
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  font-size: var(--text-sm);
  font-weight: 500;
  transition: all 0.2s;
}

.button-primary {
  background-color: var(--primary-blue);
  color: white;
}

.button-primary:hover {
  background-color: var(--primary-hover);
}

.button-secondary {
  background-color: #f3f4f6;
  color: var(--text-primary);
}

.button-secondary:hover {
  background-color: #e5e7eb;
}
```

### Progress Bars
```css
.progress-bar {
  height: 0.5rem;
  background-color: #f3f4f6;
  border-radius: 0.25rem;
  overflow: hidden;
}

.progress-bar .progress {
  height: 100%;
  background-color: var(--primary-blue);
  transition: width 0.3s ease;
}
```

## Responsive Design

### Breakpoints
```css
/* Mobile */
@media (max-width: 640px) {
  .writing-mode-container {
    flex-direction: column;
  }

  .writing-sidebar {
    width: 100%;
  }
}

/* Tablet */
@media (min-width: 641px) and (max-width: 1024px) {
  .writing-sidebar {
    width: 280px;
  }
}

/* Desktop */
@media (min-width: 1025px) {
  .writing-sidebar {
    width: 320px;
  }
}
```

## Customization

### Theme Variables
To customize the theme, override these CSS variables in your root stylesheet:

```css
:root {
  /* Colors */
  --primary-blue: #3b82f6;
  --primary-hover: #2563eb;
  --primary-focus: #1d4ed8;
  --success-green: #059669;
  --warning-amber: #f59e0b;
  --error-red: #ef4444;
  --text-primary: #1f2937;
  --text-secondary: #6b7280;
  --border-color: #e5e7eb;
  --background: #ffffff;

  /* Typography */
  --font-sans: your-font-family, sans-serif;
  --font-mono: your-mono-font, monospace;
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;

  /* Spacing */
  --spacing-1: 0.25rem;
  --spacing-2: 0.5rem;
  --spacing-3: 0.75rem;
  --spacing-4: 1rem;
  --spacing-6: 1.5rem;
  --spacing-8: 2rem;

  /* Border Radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
}
```

## Best Practices

1. **Consistency**
   - Use CSS variables for colors, spacing, and typography
   - Follow the established component structure
   - Maintain consistent naming conventions

2. **Performance**
   - Use CSS Grid and Flexbox for layouts
   - Minimize nested selectors
   - Use hardware-accelerated properties for animations

3. **Accessibility**
   - Ensure sufficient color contrast
   - Provide focus styles for interactive elements
   - Support reduced motion preferences

4. **Maintainability**
   - Keep styles modular and scoped
   - Use meaningful class names
   - Document complex CSS rules

5. **Responsive Design**
   - Use mobile-first approach
   - Test across different devices
   - Ensure fluid typography and spacing 