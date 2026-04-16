import React from 'react';
import { useProgressTracking } from '@/features/visualization/components/progress/hooks/useProgressTracking';
import { ProgressChart } from '@/features/visualization/components/progress/ProgressChart';
import { PhaseGauge } from '@/features/visualization/components/progress/PhaseGauge';
import { TaskHeatmap } from '@/features/visualization/components/progress/TaskHeatmap';

export const ProgressDashboardV2: React.FC = () => {
  const { report, phases, tasks, history } = useProgressTracking();

  return (
    <div className="progress-dashboard-v2">
      <div className="dashboard-header">
        <h1>Project Progress Dashboard</h1>
      </div>
      
      <div className="dashboard-grid">
        <div className="grid-item phase-gauges">
          {Array.from(phases.values()).map(phase => (
            <PhaseGauge key={phase.id} phase={phase} />
          ))}
        </div>
        
        <div className="grid-item progress-trends">
          <ProgressChart 
            history={history}
            timeRange="week"
          />
        </div>
        
        <div className="grid-item task-overview">
          <TaskHeatmap 
            tasks={Array.from(tasks.values())}
          />
        </div>
      </div>

      <style jsx>{`
        .progress-dashboard-v2 {
          padding: 20px;
          background: #f5f5f5;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          margin-top: 20px;
        }

        .grid-item {
          background: white;
          padding: 20px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
      `}</style>
    </div>
  );
}; 
