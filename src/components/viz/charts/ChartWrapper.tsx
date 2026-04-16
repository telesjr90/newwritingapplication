import React from 'react';
import { Line, Radar, Bubble, Scatter } from 'react-chartjs-2';
import type { ChartProps, ChartType } from '@/components/viz/charts/types/charts';

export const LineChart = (props: ChartProps<'line'>) => <Line {...props} />;
export const RadarChart = (props: ChartProps<'radar'>) => <Radar {...props} />;
export const BubbleChart = (props: ChartProps<'bubble'>) => <Bubble {...props} />;
export const ScatterChart = (props: ChartProps<'scatter'>) => <Scatter {...props} />; 
