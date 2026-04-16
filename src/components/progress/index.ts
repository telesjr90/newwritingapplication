import { LinearProgress } from '@mui/material';

export interface ProgressProps {
  variant: 'linear';
  value: number;
  showValue?: boolean;
  label?: string;
}

export const Progress = LinearProgress;

export { default as CircularProgress } from './CircularProgress';
export { default as CountdownProgress } from './CountdownProgress';
export { default as LinearProgress } from './LinearProgress';
export { default as StepsProgress } from './StepsProgress';

export type { CircularProgressProps } from './CircularProgress';
export type { CountdownProgressProps } from './CountdownProgress';
export type { LinearProgressProps } from './LinearProgress';
export type { Step, StepsProgressProps } from './StepsProgress';
