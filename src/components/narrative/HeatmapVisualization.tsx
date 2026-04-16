import React from 'react';
import { motion } from 'framer-motion';
import { DramaticaPattern } from '@/components/narrative/types/narrative';
import { getPatternColor } from '@/components/narrative/utils/patternColors';

interface HeatmapProps {
  data: Array<{
    x: string;
    y: string;
    value: number;
    type?: string;
  }>;
  xLabels: string[];
  yLabels: string[];
  onCellClick?: (x: string, y: string) => void;
}

export const HeatmapVisualization = ({
  data,
  xLabels,
  yLabels,
  onCellClick
}: HeatmapProps) => {
  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <div className="grid" style={{ 
        gridTemplateColumns: `auto repeat(${xLabels.length}, minmax(0, 1fr))` 
      }}>
        {/* Y-axis labels */}
        <div /> {/* Empty corner cell */}
        {xLabels.map(label => (
          <div key={label} className="text-xs text-gray-500 text-center p-1">
            {label}
          </div>
        ))}

        {/* Heatmap cells */}
        {yLabels.map(y => (
          <React.Fragment key={y}>
            <div className="text-xs text-gray-500 p-1">{y}</div>
            {xLabels.map(x => {
              const cell = data.find(d => d.x === x && d.y === y);
              const intensity = cell ? cell.value / maxValue : 0;
              const color = cell?.type ? getPatternColor(cell.type) : 'rgb(59, 130, 246)';

              return (
                <motion.div
                  key={`${x}-${y}`}
                  className="aspect-square rounded cursor-pointer"
                  style={{
                    backgroundColor: color,
                    opacity: intensity * 0.8 + 0.2
                  }}
                  whileHover={{ scale: 1.1 }}
                  onClick={() => onCellClick?.(x, y)}
                />
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}; 
