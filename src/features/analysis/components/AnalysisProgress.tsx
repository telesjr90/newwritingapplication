import { LinearProgress, Tooltip } from '@mui/material';
import React from 'react';
import { AnalysisProgress as AnalysisProgressType } from '../types/analysis.types';

interface AnalysisProgressProps {
  progress: AnalysisProgressType;
  className?: string;
}

export const AnalysisProgress: React.FC<AnalysisProgressProps> = ({ progress, className }) => {
  return (
    <Tooltip title={`Analysis Progress: ${Math.round(progress.overall)}%`}>
      <div className={`flex flex-col ${className}`}>
        <LinearProgress variant="determinate" value={progress.overall} className="w-full" />
        <span className="text-xs text-center mt-1">
          {progress.stage}: {Math.round(progress.overall)}%
        </span>
      </div>
    </Tooltip>
  );
};
