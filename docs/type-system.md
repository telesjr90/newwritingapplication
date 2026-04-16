# Type System Documentation

## Chart.js Integration and Type System Changes

### Overview
This document outlines the type system changes implemented to support Chart.js v3 integration and improve overall type safety in the application.

### Key Changes

#### 1. Custom Type Declarations
Location: `src/types/chart.d.ts`

We've implemented custom type declarations for Chart.js v3 to provide better TypeScript support:

```typescript
// Chart.js core types
interface ChartConfiguration {
  type: 'line' | 'bar' | 'radar' | 'doughnut' | 'pie' | 'polarArea' | 'bubble' | 'scatter';
  data: ChartData;
  options?: ChartOptions;
}

// Data structure types
interface ChartData {
  labels?: string[];
  datasets: ChartDataset[];
}

// Dataset configuration
interface ChartDataset {
  label?: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
  hoverBackgroundColor?: string | string[];
  [key: string]: any;
}
```

#### 2. TypeScript Configuration
Location: `tsconfig.json`

Updated TypeScript configuration to support module resolution and type declarations:

```json
{
  "compilerOptions": {
    "typeRoots": [
      "./node_modules/@types",
      "./src/types"
    ],
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true
  }
}
```

#### 3. ESLint Configuration
Location: `.eslintrc.json`

Added specific rules for type checking and module imports:

```json
{
  "rules": {
    "@typescript-eslint/explicit-module-boundary-types": "off",
    "@typescript-eslint/no-explicit-any": "off"
  },
  "overrides": [
    {
      "files": ["src/types/**/*.d.ts"],
      "rules": {
        "@typescript-eslint/no-explicit-any": "off"
      }
    }
  ]
}
```

### Usage Examples

#### 1. Basic Chart Component
```typescript
import { Chart, ChartData, ChartOptions } from 'chart.js';
import { Pie } from 'react-chartjs-2';

interface PieChartData extends ChartData {
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
    hoverBackgroundColor: string[];
  }>;
}

const data: PieChartData = {
  labels: ['Label 1', 'Label 2'],
  datasets: [{
    label: 'Dataset 1',
    data: [10, 20],
    backgroundColor: ['rgba(255, 0, 0, 0.2)', 'rgba(0, 255, 0, 0.2)'],
    borderColor: ['rgba(255, 0, 0, 1)', 'rgba(0, 255, 0, 1)'],
    borderWidth: 1,
    hoverBackgroundColor: ['rgba(255, 0, 0, 0.4)', 'rgba(0, 255, 0, 0.4)']
  }]
};
```

#### 2. Chart Options
```typescript
interface PieChartOptions extends ChartOptions {
  responsive: boolean;
  animation: {
    animateScale: boolean;
    animateRotate: boolean;
    duration: number;
  };
  plugins: {
    legend: {
      position: 'top';
      labels: {
        generateLabels: (chart: Chart) => Array<{
          text: string;
          fillStyle: string;
          strokeStyle: string;
          hidden: boolean;
          lineCap: string;
          lineWidth: number;
        }>;
      };
    };
    tooltip: {
      callbacks: {
        label: (context: { dataIndex: number }) => string[];
      };
    };
  };
}
```

### Best Practices

1. **Type Imports**
   ```typescript
   // Prefer explicit imports
   import { Chart, ChartData, ChartOptions } from 'chart.js';
   import { Pie } from 'react-chartjs-2';
   ```

2. **Component Registration**
   ```typescript
   // Register required components at the top of your file
   Chart.register(...registerables);
   ```

3. **Type Extensions**
   ```typescript
   // Extend base types for specific chart types
   interface CustomChartData extends ChartData {
     // Add custom properties
   }
   ```

### Known Limitations

1. **Any Types**
   - Some Chart.js callbacks still use `any` types
   - Event parameters in click and hover handlers use `any`
   - These are maintained for compatibility with Chart.js v3

2. **Module Resolution**
   - Custom type declarations may need updates with Chart.js updates
   - Some third-party plugins may not have proper type support

### Migration Guide

1. **Update Dependencies**
   ```bash
   npm install chart.js@^3.9.1 react-chartjs-2@^4.3.1 @types/chart.js@^2.9.37
   ```

2. **Import Changes**
   ```typescript
   // Old imports
   import { Chart } from 'chart.js/auto';
   
   // New imports
   import { Chart, registerables } from 'chart.js';
   Chart.register(...registerables);
   ```

3. **Type Updates**
   ```typescript
   // Old type usage
   type ChartData = any;
   
   // New type usage
   interface ChartData {
     labels?: string[];
     datasets: ChartDataset[];
   }
   ```

### Troubleshooting

1. **Module Not Found Errors**
   - Verify `typeRoots` in `tsconfig.json`
   - Check import paths are correct
   - Ensure all required dependencies are installed

2. **Type Errors**
   - Check custom type declarations match your Chart.js version
   - Verify component registration
   - Review type extensions for compatibility

3. **ESLint Errors**
   - Update `.eslintrc.json` rules if needed
   - Use appropriate overrides for `.d.ts` files
   - Consider using `// @ts-ignore` for edge cases

### Future Improvements

1. **Type Safety**
   - Replace remaining `any` types with proper types
   - Add stricter type checking for callbacks
   - Improve event type definitions

2. **Documentation**
   - Add more usage examples
   - Document common patterns
   - Create troubleshooting guide

3. **Testing**
   - Add type testing
   - Implement test utilities
   - Create test helpers for chart components 