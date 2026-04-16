import { forwardRef } from 'react';

const createChartComponent = (name: string) => {
  return forwardRef((props: any, ref: any) => {
    return (
      <canvas
        data-testid={`mock-${name.toLowerCase()}`}
        ref={ref}
        role="img"
        {...props}
      />
    );
  });
};

export const Line = createChartComponent('Line');
export const Bar = createChartComponent('Bar');
export const Pie = createChartComponent('Pie');
export const Doughnut = createChartComponent('Doughnut');
export const Radar = createChartComponent('Radar');
export const PolarArea = createChartComponent('PolarArea');
export const Bubble = createChartComponent('Bubble');
export const Scatter = createChartComponent('Scatter');

export default {
  Line,
  Bar,
  Pie,
  Doughnut,
  Radar,
  PolarArea,
  Bubble,
  Scatter,
};
