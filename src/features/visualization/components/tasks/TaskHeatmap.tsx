import React from 'react';
import { Task } from '@/features/visualization/components/tasks/types/progress';

interface TaskHeatmapProps {
  tasks: Task[];
}

export const TaskHeatmap: React.FC<TaskHeatmapProps> = ({ tasks }) => {
  const getHeatColor = (progress: number): string => {
    if (progress < 25) {return '#ffebee';}
    if (progress < 50) {return '#ffcdd2';}
    if (progress < 75) {return '#ef9a9a';}
    return '#e57373';
  };

  return (
    <div className="task-heatmap">
      <h3>Task Progress Heatmap</h3>
      <div className="heatmap-grid">
        {tasks.map(task => (
          <div
            key={task.id}
            className="heatmap-cell"
            style={{
              backgroundColor: getHeatColor(task.progress)
            }}
          >
            <div className="cell-content">
              <div className="task-name">{task.name}</div>
              <div className="task-progress">{`${Math.round(task.progress)}%`}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}; 
