import React, { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { CognitiveHeuristic } from '@/features/analysis/components/visualization/types/cognitive';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface HeuristicsChartProps {
  heuristics: CognitiveHeuristic[];
  onHeuristicSelect?: (heuristic: CognitiveHeuristic) => void;
}

export const HeuristicsChart: React.FC<HeuristicsChartProps> = ({ 
  heuristics,
  onHeuristicSelect
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [effectivenessFilter, setEffectivenessFilter] = useState<'all' | 'high' | 'low'>('all');
  const [sortBy, setSortBy] = useState<'name' | 'effectiveness'>('effectiveness');

  const filteredHeuristics = heuristics
    .filter(h => {
      if (effectivenessFilter === 'high') {return h.effectiveness >= 0.7;}
      if (effectivenessFilter === 'low') {return h.effectiveness < 0.7;}
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'name') {return a.name.localeCompare(b.name);}
      return b.effectiveness - a.effectiveness;
    });

  const data = {
    labels: filteredHeuristics.map(h => h.name),
    datasets: [
      {
        label: 'Effectiveness',
        data: filteredHeuristics.map(h => h.effectiveness * 100),
        backgroundColor: filteredHeuristics.map((_, index) => 
          activeIndex === index 
            ? 'rgba(75, 192, 192, 0.8)'
            : 'rgba(75, 192, 192, 0.5)'
        ),
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
        hoverBackgroundColor: 'rgba(75, 192, 192, 0.8)',
      },
    ],
  };

  const options = {
    responsive: true,
    animation: {
      duration: 500,
      easing: 'easeInOutQuart'
    },
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Heuristics Effectiveness',
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const heuristic = filteredHeuristics[context.dataIndex];
            return [
              `Effectiveness: ${context.formattedValue}%`,
              `Applications: ${heuristic.applications.length}`
            ];
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
    onClick: (event: any, elements: any[]) => {
      if (elements.length > 0) {
        const index = elements[0].index;
        setActiveIndex(index);
        onHeuristicSelect?.(filteredHeuristics[index]);
      }
    },
    onHover: (event: any, elements: any[]) => {
      if (elements.length > 0) {
        setActiveIndex(elements[0].index);
      } else {
        setActiveIndex(null);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-x-2">
          <select
            value={effectivenessFilter}
            onChange={(e) => setEffectivenessFilter(e.target.value as any)}
            className="text-sm border rounded px-2 py-1"
          >
            <option value="all">All Effectiveness</option>
            <option value="high">High Effectiveness (≥70%)</option>
            <option value="low">Low Effectiveness (&lt;70%)</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-sm border rounded px-2 py-1"
          >
            <option value="effectiveness">Sort by Effectiveness</option>
            <option value="name">Sort by Name</option>
          </select>
        </div>
        <div className="text-sm text-gray-600">
          Showing {filteredHeuristics.length} of {heuristics.length} heuristics
        </div>
      </div>
      <Bar data={data} options={options} />
    </div>
  );
}; 
