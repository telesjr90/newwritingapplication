import React from 'react';
import { motion } from 'framer-motion';
import { DramaticaPattern } from '@/components/narrative/types/narrative';
import { ErrorBoundary } from 'react-error-boundary';

interface GanttItem {
  id: string;
  start: number;
  end: number;
  type: string;
  dependencies?: string[];
  progress: number;
}

interface GanttChartProps {
  items: GanttItem[];
  startDate: Date;
  endDate: Date;
  onItemClick?: (id: string) => void;
}

export const GanttChart: React.FC<GanttChartProps> = ({
  items,
  startDate,
  endDate,
  onItemClick
}) => {
  const totalDuration = endDate.getTime() - startDate.getTime();

  const getItemStyle = (item: GanttItem) => {
    const left = ((item.start - startDate.getTime()) / totalDuration) * 100;
    const width = ((item.end - item.start) / totalDuration) * 100;

    return {
      left: `${left}%`,
      width: `${width}%`,
      backgroundColor: getPatternColor(item.type)
    };
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Timeline</h3>
      <div className="relative">
        {/* Time scale */}
        <div className="flex justify-between text-xs text-gray-500 mb-2">
          {Array.from({ length: 5 }).map((_, i) => {
            const date = new Date(
              startDate.getTime() + (totalDuration * i) / 4
            );
            return (
              <div key={i}>
                {date.toLocaleDateString()}
              </div>
            );
          })}
        </div>

        {/* Gantt bars */}
        <div className="space-y-2">
          {items.map(item => (
            <motion.div
              key={item.id}
              className="relative h-8 bg-gray-100 rounded"
              whileHover={{ scale: 1.02 }}
              onClick={() => onItemClick?.(item.id)}
            >
              <motion.div
                className="absolute h-full rounded"
                style={getItemStyle(item)}
                initial={{ width: 0 }}
                animate={{ width: `${((item.end - item.start) / totalDuration) * 100}%` }}
                transition={{ duration: 0.5 }}
              >
                <div className="px-2 py-1 text-xs text-white truncate">
                  {item.id}
                </div>
                {/* Progress bar */}
                <div
                  className="absolute bottom-0 left-0 h-1 bg-white bg-opacity-30"
                  style={{ width: `${item.progress * 100}%` }}
                />
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Dependencies */}
        <svg className="absolute inset-0 pointer-events-none">
          {items.map(item =>
            item.dependencies?.map(depId => {
              const dep = items.find(i => i.id === depId);
              if (!dep) {return null;}
              return (
                <line
                  key={`${item.id}-${depId}`}
                  x1={`${((dep.end - startDate.getTime()) / totalDuration) * 100}%`}
                  y1={`${items.indexOf(dep) * 40 + 20}px`}
                  x2={`${((item.start - startDate.getTime()) / totalDuration) * 100}%`}
                  y2={`${items.indexOf(item) * 40 + 20}px`}
                  stroke="rgba(156, 163, 175, 0.4)"
                  strokeWidth="1"
                  strokeDasharray="4"
                />
              );
            })
          )}
        </svg>
      </div>
    </div>
  );
}; 
