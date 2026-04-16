import React from 'react';
import { Trait } from '@/features/analysis/components/visualization/types/analysis';
import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface TraitChartProps {
  traits: Trait[];
}

export const TraitChart: React.FC<TraitChartProps> = ({ traits }) => {
  const traitsByType = traits.reduce((acc, trait) => {
    if (!acc[trait.type]) {
      acc[trait.type] = [];
    }
    acc[trait.type].push(trait);
    return acc;
  }, {} as Record<Trait['type'], Trait[]>);

  const data = {
    labels: Object.keys(traitsByType).map(type => 
      type.charAt(0).toUpperCase() + type.slice(1)
    ),
    datasets: [{
      label: 'Trait Values',
      data: Object.values(traitsByType).map(typeTraits => 
        typeTraits.reduce((sum, trait) => sum + trait.value, 0) / typeTraits.length
      ),
      backgroundColor: 'rgba(37, 99, 235, 0.2)',
      borderColor: 'rgba(37, 99, 235, 1)',
      borderWidth: 2,
      pointBackgroundColor: 'rgba(37, 99, 235, 1)',
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: 'rgba(37, 99, 235, 1)'
    }]
  };

  const options = {
    scales: {
      r: {
        beginAtZero: true,
        max: 1,
        ticks: {
          stepSize: 0.2
        }
      }
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const value = context.raw;
            return `Value: ${(value * 100).toFixed(1)}%`;
          }
        }
      }
    }
  };

  return (
    <div className="trait-chart">
      <Radar data={data} options={options} />
    </div>
  );
}; 
