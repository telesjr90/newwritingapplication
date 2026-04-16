import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { Tooltip } from '@mui/material';
import React from 'react';
import type { PeriodComparison } from '../types/stats';

interface ComparisonIndicatorProps {
  comparison: PeriodComparison;
  className?: string;
}

export const ComparisonIndicator: React.FC<ComparisonIndicatorProps> = ({
  comparison,
  className,
}) => {
  const { percentageChange, trend } = comparison;

  const getColor = () => {
    switch (trend) {
      case 'up':
        return '#4caf50';
      case 'down':
        return '#f44336';
      default:
        return '#757575';
    }
  };

  const getIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUpIcon sx={{ fontSize: 16 }} />;
      case 'down':
        return <TrendingDownIcon sx={{ fontSize: 16 }} />;
      default:
        return <TrendingFlatIcon sx={{ fontSize: 16 }} />;
    }
  };

  const tooltipContent = `
    Previous period: ${comparison.previousValue}
    Current period: ${comparison.currentValue}
    Change: ${percentageChange > 0 ? '+' : ''}${percentageChange.toFixed(1)}%
  `;

  return (
    <Tooltip title={tooltipContent} arrow placement="top">
      <div
        className={className}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          color: getColor(),
          fontSize: '0.875rem',
        }}
      >
        {getIcon()}
        <span>
          {percentageChange > 0 ? '+' : ''}
          {percentageChange.toFixed(1)}%
        </span>
      </div>
    </Tooltip>
  );
};
