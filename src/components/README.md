# ErrorToast

## Overview
Component description

## Props
| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| message | string | true | - |  |
| duration | number | false | - |  |
| onClose | () => void | false | - |  |

## Usage Examples


## Best Practices
- Add best practices here

## Accessibility
- Add accessibility guidelines here

## Related Components
- Add related components here

# Components Directory Structure

## Overview
This directory contains all React components organized by domain and functionality.

## Directory Structure

### Analysis Components (`/analysis`)
- `/base` - Base analysis components and utilities
- `/belief` - Belief system analysis components
- `/character` - Character analysis and network components
- `/dramatica` - Dramatica story analysis components
- `/narrative` - Narrative analysis components
- `/pipeline` - Analysis pipeline components
- `/results` - Analysis results display components
- `/structure` - Story structure analysis components
- `/text` - Text analysis components
- `/theme` - Theme analysis components

### Visualization Components (`/viz`)
- `/charts` - Chart and graph components
- Visualization utilities and shared components

### Editor Components (`/editor`)
- `/world` - World building components
- Editor-related utilities and shared components

### Common Components
- `/common` - Shared UI components
- `/layout` - Layout components
- `/ui` - Basic UI elements
- `/panels` - Panel components
- `/pages` - Page components

## Component Guidelines

1. Component Organization:
   - Components should be placed in domain-specific directories
   - Shared components go in `/common`
   - Each component should have its styles in a `.module.scss` file

2. File Structure:
   - Component file (`.tsx` or `.jsx`)
   - Styles file (`.module.scss`)
   - Tests (in `__tests__` directory)
   - Types (if needed, in `types.ts`)

3. Import Guidelines:
   - Use relative imports for closely related components
   - Use absolute imports for shared utilities and types
   - Keep import paths as short as possible

4. Style Guidelines:
   - Use CSS Modules for component styles
   - Keep styles close to their components
   - Use shared variables from theme

## Testing
- Test files should be placed in `__tests__` directories
- Follow the same directory structure as source files
- Use meaningful test descriptions

## Future Considerations
- Consider splitting large directories if they grow too big
- Maintain clear separation of concerns
- Document complex component interactions
