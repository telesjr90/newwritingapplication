import React from 'react';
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface ProgressionTimelineProps {
  progression: {
    startPoint: number;
    endPoint: number;
    milestones: Array<{
      point: number;
      description: string;
    }>;
  };
}

export const ProgressionTimeline: React.FC<ProgressionTimelineProps> = ({ progression }) => {
  const sortedMilestones = [...progression.milestones].sort((a, b) => a.point - b.point);
  
  const data = {
    labels: ['Start', ...sortedMilestones.map((_, index) => `Milestone ${index + 1}`), 'End'],
    datasets: [
      {
        label: 'Character Progression',
        data: [progression.startPoint, ...sortedMilestones.map(m => m.point), progression.endPoint],
        borderColor: 'rgba(37, 99, 235, 1)',
        backgroundColor: 'rgba(37, 99, 235, 0.2)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            if (context.dataIndex === 0) {return 'Starting Point';}
            if (context.dataIndex === context.dataset.data.length - 1) {return 'End Point';}
            const milestone = sortedMilestones[context.dataIndex - 1];
            return milestone.description;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 1,
        ticks: {
          callback: (value: number) => `${(value * 100).toFixed(0)}%`
        }
      }
    }
  };

  return (
    <div className="progression-timeline">
      <Line data={data} options={options} />
      
      <div className="milestone-descriptions">
        {sortedMilestones.map((milestone, index) => (
          <div key={index} className="milestone">
            <span className="milestone-point">
              {(milestone.point * 100).toFixed(0)}%
            </span>
            <p className="milestone-description">
              {milestone.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}; 