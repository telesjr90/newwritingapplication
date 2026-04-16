import React, { useState, useEffect, ReactElement } from 'react';
import type { CognitivePattern } from '@/features/analysis/components/visualization/types/cognitive';

interface BiasGaugeProps {
  bias: CognitivePattern;
  onBiasClick?: (bias: CognitivePattern) => void;
}

interface Occurrence {
  id: string;
  text: string;
}

export const BiasGauge = ({ bias, onBiasClick }: BiasGaugeProps): ReactElement => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [showOccurrences, setShowOccurrences] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showTooltip) {
      timer = setTimeout(() => {
        setShowOccurrences(true);
      }, 1000);
    } else {
      setShowOccurrences(false);
    }
    return () => clearTimeout(timer);
  }, [showTooltip]);

  const getColorClass = (severity: number): string => {
    if (severity >= 0.7) {return 'bg-red-500';}
    if (severity >= 0.4) {return 'bg-yellow-500';}
    return 'bg-green-500';
  };

  const percentage = Math.round(bias.severity * 100);
  const colorClass = getColorClass(bias.severity);

  return (
    <div 
      className="relative"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
      onClick={() => onBiasClick?.(bias)}
    >
      <div className={`rounded-full p-4 ${colorClass} cursor-pointer`}>
        <span className="text-white font-bold">{percentage}%</span>
      </div>
      
      {showTooltip && (
        <div className="absolute left-full ml-2 bg-white shadow-lg rounded p-3 z-10 min-w-[200px]">
          <h3 className="font-bold text-gray-800">{bias.name}</h3>
          <p className="text-gray-600 text-sm mt-1">{bias.description}</p>
          {showOccurrences && bias.occurrences && (
            <div className="mt-2">
              <h4 className="font-semibold text-gray-700 text-sm">Occurrences:</h4>
              <ul className="mt-1 space-y-1">
                {bias.occurrences.map((occurrence: Occurrence) => (
                  <li key={occurrence.id} className="text-sm text-gray-600">
                    {occurrence.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}; 
