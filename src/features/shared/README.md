# Shared Utilities

This directory contains shared utilities and types used across different features in the application.

## Directory Structure

```
shared/
├── utils/
│   ├── accessibility.ts - Accessibility-related utilities
│   ├── calculations.ts - Metric calculation utilities
│   ├── chart.ts - Chart-related utilities
│   └── index.ts - Exports all utilities
├── types/
│   ├── metrics.ts - Metric-related type definitions
│   └── narrative.ts - Plot point and chart type definitions
└── tests/
    └── utils/
        ├── accessibility.test.ts
        ├── calculations.test.ts
        └── chart.test.ts
```

## Utilities

### Calculation Utilities

Located in `utils/calculations.ts`, these utilities handle various metric calculations:

- `normalizeValue`: Normalizes a value within a given range
- `calculatePercentile`: Calculates percentile of a value in a dataset
- `getMetricLevel`: Determines metric level based on thresholds
- `calculateComplexityScore`: Calculates weighted complexity scores
- `calculateTrend`: Analyzes trends between two values

### Chart Utilities

Located in `utils/chart.ts`, these utilities handle chart-related operations:

- `transformPlotPoints`: Transforms and sorts plot points
- `formatPlotPointType`: Formats plot point types for display
- `formatSignificance`: Formats significance values as percentages
- `findPlotPointByChapter`: Finds plot points by chapter number
- `getAdjacentPlotPoint`: Gets adjacent plot points
- `isValidPlotPoint`: Validates plot point objects
- `getPlotPointColor`: Gets colors for plot point types
- `calculateChartDimensions`: Calculates chart dimensions

### Accessibility Utilities

Located in `utils/accessibility.ts`, these utilities improve accessibility:

- `getAriaLabel`: Generates ARIA labels for metrics
- `getMetricDescription`: Gets descriptions based on metric values
- `getSortDescription`: Describes current sort state
- `getChartAriaLabel`: Generates ARIA labels for charts
- `getKeyboardInstructions`: Provides keyboard navigation instructions

## Usage

Import utilities from the shared module:

```typescript
import { normalizeValue, calculateTrend } from '@/features/shared/utils';
// or using relative paths
import { normalizeValue, calculateTrend } from '../../shared/utils';
```

## Testing

All utilities are thoroughly tested. Run tests using:

```bash
npm test
```

Test files are located in the `tests/utils` directory and follow the same structure as the source files.
