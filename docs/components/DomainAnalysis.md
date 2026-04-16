# Domain Analysis Visualization Components

## Overview
The domain analysis components provide a comprehensive visualization of Dramatica story analysis across four domains: Mind, Universe, Physics, and Psychology. The implementation uses Chart.js with radar charts to display domain elements and their relationships.

## Components

### DomainChart
A component that visualizes a single Dramatica domain using a radar chart.

#### Props
- `domain: DramaticaDomain` - Domain data to visualize
- `type: DomainType` - Type of domain ('mind', 'universe', 'physics', 'psychology')
- `onElementClick?: (element: DramaticaElement) => void` - Callback when an element is clicked
- `width?: number` - Chart width (default: 400)
- `height?: number` - Chart height (default: 400)

### AnalysisCharts
A component that displays the complete story analysis with all domain charts and overall analysis.

#### Props
- `analysis: DramaticaAnalysis` - Complete story analysis data
- `onElementClick?: (element: DramaticaElement) => void` - Callback when any element is clicked

## Data Structures

### DramaticaAnalysis
```typescript
interface DramaticaAnalysis {
  overall: {
    throughline: string;
    theme: string;
    conflict: string;
    resolution: string;
  };
  domains: {
    mind: DramaticaDomain;
    universe: DramaticaDomain;
    physics: DramaticaDomain;
    psychology: DramaticaDomain;
  };
  timestamp: string;
}
```

### DramaticaDomain
```typescript
interface DramaticaDomain {
  id: string;
  name: string;
  description: string;
  elements: DramaticaElement[];
  score: number;  // 0 to 1
}
```

### DramaticaElement
```typescript
interface DramaticaElement {
  id: string;
  name: string;
  description: string;
  score: number;  // 0 to 1
  attributes: {
    [key: string]: string | number;
  };
}
```

## Features
1. Interactive radar charts for each domain
2. Color-coded domains for easy differentiation
3. Overall story analysis summary
4. Detailed element information on click
5. Responsive layout with grid system
6. Customizable chart dimensions
7. Tooltips with element descriptions

## Usage Example
```tsx
import { AnalysisCharts } from './components/charts/AnalysisCharts';

const MyComponent = () => {
  const handleElementClick = (element: DramaticaElement) => {
    console.log('Selected element:', element);
  };

  return (
    <AnalysisCharts
      analysis={storyAnalysis}
      onElementClick={handleElementClick}
    />
  );
};
```

## Styling
The components use Material-UI's styling system and can be customized through theme overrides:

```typescript
const theme = createTheme({
  components: {
    OverviewContainer: {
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
1. Charts are rendered using Canvas for better performance
2. Data updates trigger efficient re-renders
3. Element details are loaded on demand
4. Chart animations are optimized

## Accessibility
1. Interactive elements are keyboard accessible
2. Color contrast meets WCAG guidelines
3. ARIA labels for chart elements
4. Screen reader support for data visualization

## Testing
Test the components using the provided `AnalysisChartsTest` component:
```tsx
import { AnalysisChartsTest } from './components/charts/AnalysisChartsTest';

const App = () => (
  <AnalysisChartsTest />
);
```

## Dependencies
- chart.js: Chart rendering library
- react-chartjs-2: React wrapper for Chart.js
- @mui/material: UI components and styling
- @mui/icons-material: Icons for controls

## Best Practices
1. Keep domain elements focused and relevant
2. Use clear and descriptive labels
3. Provide meaningful tooltips
4. Maintain consistent scoring criteria
5. Document analysis methodology
6. Regular data validation
7. Error handling for missing data

## Error Handling
1. Validate analysis data structure
2. Provide fallbacks for missing values
3. Handle click events safely
4. Graceful degradation for unsupported features

## Future Enhancements
1. Export analysis as PDF/Image
2. Compare multiple analyses
3. Timeline visualization
4. Custom chart configurations
5. Advanced filtering options
6. Detailed element relationships
7. Analysis history tracking 