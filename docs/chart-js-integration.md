# Chart.js Integration Guide

## Overview
This guide explains how to use Chart.js v3 in the application with proper TypeScript support.

## Quick Start

### 1. Installation
```bash
npm install chart.js@^3.9.1 react-chartjs-2@^4.3.1 @types/chart.js@^2.9.37
```

### 2. Basic Usage
```typescript
import { Chart, registerables } from 'chart.js';
import { Pie } from 'react-chartjs-2';

// Register Chart.js components
Chart.register(...registerables);

// Create your chart component
const MyChart = () => {
  const data = {
    labels: ['Red', 'Blue', 'Yellow'],
    datasets: [{
      label: 'My Dataset',
      data: [300, 50, 100],
      backgroundColor: [
        'rgb(255, 99, 132)',
        'rgb(54, 162, 235)',
        'rgb(255, 205, 86)'
      ]
    }]
  };

  return <Pie data={data} />;
};
```

## Component Types

### Available Chart Types
- `Line`
- `Bar`
- `Radar`
- `Doughnut`
- `Pie`
- `PolarArea`
- `Bubble`
- `Scatter`

### Type Definitions
Each chart type has its own type definitions:

```typescript
// Chart Data
interface ChartData {
  labels?: string[];
  datasets: ChartDataset[];
}

// Chart Options
interface ChartOptions {
  responsive?: boolean;
  animation?: {
    animateScale?: boolean;
    animateRotate?: boolean;
    duration?: number;
  };
  plugins?: {
    legend?: {
      position?: 'top' | 'left' | 'bottom' | 'right';
    };
    tooltip?: {
      callbacks?: {
        label?: (context: any) => string | string[];
      };
    };
  };
}
```

## Examples

### 1. Pie Chart with Custom Options
```typescript
const PieChart = () => {
  const data = {
    labels: ['A', 'B', 'C'],
    datasets: [{
      data: [30, 20, 50],
      backgroundColor: [
        'rgba(255, 99, 132, 0.5)',
        'rgba(54, 162, 235, 0.5)',
        'rgba(255, 206, 86, 0.5)'
      ]
    }]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const
      },
      tooltip: {
        callbacks: {
          label: (context: any) => `Value: ${context.raw}`
        }
      }
    }
  };

  return <Pie data={data} options={options} />;
};
```

### 2. Interactive Chart
```typescript
const InteractiveChart = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const data = {
    // ... data configuration
  };

  const options = {
    onClick: (event: any, elements: any[]) => {
      if (elements.length > 0) {
        const index = elements[0].index;
        setActiveIndex(index);
      }
    },
    // ... other options
  };

  return <Pie data={data} options={options} />;
};
```

## Best Practices

### 1. Component Registration
Always register required components at the start of your application:
```typescript
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);
```

### 2. Type Safety
Use proper type annotations:
```typescript
interface ChartProps {
  data: ChartData;
  options?: ChartOptions;
}

const MyChart: React.FC<ChartProps> = ({ data, options }) => {
  return <Pie data={data} options={options} />;
};
```

### 3. Event Handling
Handle chart events safely:
```typescript
const handleClick = (event: any, elements: any[]) => {
  if (!elements.length) return;
  const [first] = elements;
  console.log(`Clicked on element at index ${first.index}`);
};
```

## Troubleshooting

### Common Issues

1. **Module Not Found**
```typescript
// Wrong
import { Chart } from 'chart.js';

// Correct
import { Chart } from 'chart.js/auto';
// or
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);
```

2. **Type Errors**
```typescript
// Wrong
const data = {
  datasets: [{ data: [1, 2, 3] }]
};

// Correct
const data: ChartData = {
  labels: ['A', 'B', 'C'],
  datasets: [{
    label: 'Dataset 1',
    data: [1, 2, 3]
  }]
};
```

3. **Component Registration**
```typescript
// Wrong
import { Pie } from 'react-chartjs-2';
// ... directly using components

// Correct
import { Chart, registerables } from 'chart.js';
import { Pie } from 'react-chartjs-2';

Chart.register(...registerables);
// ... then use components
```

## Advanced Usage

### 1. Custom Plugins
```typescript
const customPlugin = {
  id: 'customPlugin',
  beforeDraw: (chart: any) => {
    // Custom drawing logic
  }
};

const MyChart = () => {
  const options = {
    plugins: {
      customPlugin: {
        // plugin options
      }
    }
  };

  return <Pie data={data} options={options} plugins={[customPlugin]} />;
};
```

### 2. Dynamic Updates
```typescript
const DynamicChart = () => {
  const [chartData, setChartData] = useState<ChartData>(initialData);

  useEffect(() => {
    const interval = setInterval(() => {
      setChartData(prevData => ({
        ...prevData,
        datasets: prevData.datasets.map(dataset => ({
          ...dataset,
          data: dataset.data.map(() => Math.random() * 100)
        }))
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return <Pie data={chartData} />;
};
```

## Resources

- [Chart.js Documentation](https://www.chartjs.org/docs/3.9.1/)
- [react-chartjs-2 Documentation](https://react-chartjs-2.js.org/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/) 