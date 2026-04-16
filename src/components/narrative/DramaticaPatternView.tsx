import React from 'react';
import { motion } from 'framer-motion';
import type { DramaticaPattern } from '@/components/narrative/types/narrative';
import type { DramaticaQuad } from '@/components/narrative/types/dramatica';
import { DRAMATICA_QUADS, analyzeDramaticaQuad, analyzeProgressionPattern } from '@/components/narrative/utils/dramaticaPatterns';
import { LineChart, RadarChart } from '@/components/narrative/charts/ChartWrapper';
import type { ChartProps } from '@/components/narrative/types/charts';

interface DramaticaPatternViewProps {
  pattern: DramaticaPattern;
  onElementClick?: (element: string) => void;
}

export const DramaticaPatternView: FC<DramaticaPatternViewProps> = ({
  pattern,
  onElementClick
}) => {
  const quadAnalysis = analyzeDramaticaQuad(pattern);
  const progressionAnalysis = analyzeProgressionPattern(pattern);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <QuadrantView pattern={pattern} quadAnalysis={quadAnalysis} />
        <ProgressionView pattern={pattern} progressionAnalysis={progressionAnalysis} />
      </div>
      <ElementRelationships pattern={pattern} onElementClick={onElementClick} />
    </div>
  );
};

const QuadrantView: FC<{
  pattern: DramaticaPattern;
  quadAnalysis: ReturnType<typeof analyzeDramaticaQuad>;
}> = ({ pattern, quadAnalysis }) => {
  const quad = DRAMATICA_QUADS[pattern.characteristics.quad];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Quad Analysis</h3>
      <div className="h-48">
        <RadarChart
          data={{
            labels: ['Quad Strength', 'Element Balance', 'Dynamic Tension'],
            datasets: [{
              label: pattern.characteristics.quad,
              data: [
                quadAnalysis.quadStrength,
                quadAnalysis.elementBalance,
                quadAnalysis.dynamicTension
              ],
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
              borderColor: 'rgb(59, 130, 246)'
            }]
          }}
          options={{
            scales: {
              r: {
                beginAtZero: true,
                max: 1
              }
            }
          }}
        />
      </div>
    </div>
  );
};

const ProgressionView: React.FC<{
  pattern: DramaticaPattern;
  progressionAnalysis: ReturnType<typeof analyzeProgressionPattern>;
}> = ({ pattern, progressionAnalysis }) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Progression Analysis</h3>
      <div className="h-48">
        <LineChart
          data={{
            labels: pattern.progression.map(p => p.phase),
            datasets: [{
              label: 'Value',
              data: pattern.progression.map(p => p.value),
              borderColor: 'rgb(59, 130, 246)',
              tension: 0.4
            }]
          }}
          options={{
            scales: {
              y: {
                beginAtZero: true,
                max: 1
              }
            }
          }}
        />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {Object.entries(progressionAnalysis).map(([key, value]) => (
          <div key={key} className="text-center">
            <div className="text-xs text-gray-500">{key}</div>
            <div className="text-sm font-medium">
              {(Number(value) * 100).toFixed(0)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ElementRelationships: React.FC<{
  pattern: DramaticaPattern;
  onElementClick?: (element: string) => void;
}> = ({ pattern, onElementClick }) => {
  const quad = DRAMATICA_QUADS[pattern.characteristics.quad];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm">
      <h3 className="text-sm font-medium mb-4">Element Relationships</h3>
      <div className="grid grid-cols-2 gap-4">
        {quad.opposites.map(([a, b], index) => (
          <div key={index} className="flex items-center justify-between">
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => onElementClick?.(a)}
              className={`px-2 py-1 rounded text-xs ${
                pattern.elements.includes(a) ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'
              }`}
            >
              {a}
            </motion.button>
            <div className="h-px w-8 bg-gray-300" />
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => onElementClick?.(b)}
              className={`px-2 py-1 rounded text-xs ${
                pattern.elements.includes(b) ? 'bg-blue-100 text-blue-700' : 'bg-gray-100'
              }`}
            >
              {b}
            </motion.button>
          </div>
        ))}
      </div>
    </div>
  );
}; 
