import React from 'react';
import { NarrativeAnalysis } from '@/components/narrative/types/narrative';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface ConflictAnalysisProps {
  analysis: NarrativeAnalysis;
}

export const ConflictAnalysis: React.FC<ConflictAnalysisProps> = ({ analysis }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Conflict Analysis</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-4">Conflict Progression</h3>
          <Line
            data={{
              labels: analysis.conflicts.map(c => c.stage),
              datasets: [{
                label: 'Intensity',
                data: analysis.conflicts.map(c => c.intensity),
                borderColor: 'rgb(59, 130, 246)',
                tension: 0.1
              }]
            }}
            options={{
              responsive: true,
              scales: {
                y: {
                  beginAtZero: true
                }
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};
