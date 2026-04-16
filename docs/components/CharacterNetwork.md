# Character Network Visualization Components

## Overview
The character network visualization components provide an interactive way to visualize and explore relationships between characters in a story. The implementation uses the vis-network library to create a force-directed graph visualization.

## Components

### CharacterNetwork
The main component that handles the visualization of character relationships.

#### Props
- `characters: Character[]` - Array of character objects with their relationships
- `onCharacterSelect?: (character: Character) => void` - Callback when a character is selected
- `height?: string | number` - Height of the network container (default: '600px')

#### Character Interface
```typescript
interface Character {
  id: string;
  name: string;
  type: string;  // 'protagonist', 'antagonist', 'supporting', 'minor'
  traits: string[];
  relationships: Relationship[];
}

interface Relationship {
  targetId: string;
  type: string;
  strength: number;  // 0.0 to 1.0
}
```

### NetworkGraph
A lower-level component that provides a customizable graph visualization with zoom and pan controls.

#### Props
- `nodes: DataSet<Node>` - Dataset of nodes
- `edges: DataSet<Edge>` - Dataset of edges
- `options?: Options` - Vis-network options for customization
- `onSelect?: (nodeIds: string[], edgeIds: string[]) => void` - Selection callback
- `onStabilized?: () => void` - Called when the graph layout stabilizes
- `height?: string | number` - Height of the graph container

## Features
1. Interactive visualization of character relationships
2. Color-coded character types
3. Relationship strength visualization through edge thickness
4. Zoom and pan controls
5. Character selection and details display
6. Automatic layout using force-directed algorithm
7. Customizable appearance through theming

## Usage Example
```tsx
import { CharacterNetwork, Character } from './components/visualization/CharacterNetwork';

const characters: Character[] = [
  {
    id: '1',
    name: 'Protagonist',
    type: 'protagonist',
    traits: ['brave', 'determined'],
    relationships: [
      { targetId: '2', type: 'friend', strength: 0.8 }
    ]
  },
  // ... more characters
];

const MyComponent = () => (
  <CharacterNetwork
    characters={characters}
    onCharacterSelect={character => console.log('Selected:', character)}
    height={600}
  />
);
```

## Styling
The components use Material-UI's styling system and can be customized through theme overrides:

```typescript
const theme = createTheme({
  components: {
    NetworkContainer: {
      styleOverrides: {
        root: {
          // Custom styles
        }
      }
    }
  }
});
```

## Performance Considerations
1. The visualization performs best with less than 100 nodes
2. Edge rendering is optimized by hiding during zoom/pan
3. Physics simulation is stabilized after initial layout
4. Large datasets should implement pagination or filtering

## Accessibility
1. Interactive elements are keyboard accessible
2. ARIA labels are provided for controls
3. Color contrast meets WCAG guidelines
4. Screen reader support for node selection

## Testing
Test the component using the provided `CharacterNetworkTest` component:
```tsx
import { CharacterNetworkTest } from './components/visualization/CharacterNetworkTest';

const App = () => (
  <CharacterNetworkTest />
);
```

## Dependencies
- vis-network: Network visualization library
- @mui/material: UI components and styling
- @mui/icons-material: Icons for controls 