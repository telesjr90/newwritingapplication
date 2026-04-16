import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { styled } from '@mui/material/styles';
import {
  Chart,
  CategoryScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
  ChartOptions,
  ChartData
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { DomainChartProps } from '@/components/viz/charts/types/dramatica';

Chart.register(
  CategoryScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const ChartContainer = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
  boxShadow: theme.shadows[2]
}));

const getDomainColor = (type: string): string => {
  const colors = {
    mind: 'rgba(54, 162, 235, 0.6)',
    universe: 'rgba(255, 99, 132, 0.6)',
    physics: 'rgba(75, 192, 192, 0.6)',
    psychology: 'rgba(153, 102, 255, 0.6)'
  };
  return colors[type as keyof typeof colors] || 'rgba(201, 203, 207, 0.6)';
};

export const DomainChart: React.FC<DomainChartProps> = ({
  domain,
  type,
  onElementClick,
  width = 400,
  height = 400
}) => {
  const chartData = {
    labels: domain.elements.map(element => element.name),
    datasets: [
      {
        label: domain.name,
        data: domain.elements.map(element => element.score * 100),
        backgroundColor: getDomainColor(type),
        borderColor: getDomainColor(type).replace('0.6', '1'),
        borderWidth: 2,
        pointBackgroundColor: getDomainColor(type).replace('0.6', '1'),
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: getDomainColor(type).replace('0.6', '1')
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 100,
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        angleLines: {
          color: 'rgba(0, 0, 0, 0.1)'
        },
        pointLabels: {
          font: {
            size: 12
          }
        }
      }
    },
    plugins: {
      legend: {
        position: 'top' as const
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const element = domain.elements[context.dataIndex];
            return `${element.name}: ${context.formattedValue}%`;
          },
          afterLabel: (context: any) => {
            const element = domain.elements[context.dataIndex];
            return element.description;
          }
        }
      }
    },
    onClick: (_event: any, elements: any[]) => {
      if (elements.length > 0 && onElementClick) {
        const elementIndex = elements[0].index;
        const element = domain.elements[elementIndex];
        onElementClick(element);
      }
    }
  };

  return (
    <ChartContainer>
      <Typography variant="h6" gutterBottom>
        {domain.name} Domain Analysis
      </Typography>
      <Typography variant="body2" color="textSecondary" paragraph>
        {domain.description}
      </Typography>
      <Box sx={{ width, height }}>
        <Radar data={chartData} options={options} />
      </Box>
      <Typography variant="body2" color="textSecondary" sx={{ mt: 2 }}>
        Overall Score: {(domain.score * 100).toFixed(1)}%
      </Typography>
    </ChartContainer>
  );
}; 
