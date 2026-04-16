import * as React from 'react';
import { useEffect, useState } from 'react';
import {
  AnalysisTask,
  ProcessingScheduler,
  QueueStats,
  WorkerInfo,
} from '../services/optimization/ProcessingScheduler';

export const TaskSchedulerDemo: React.FC = () => {
  const [scheduler] = useState(() => new ProcessingScheduler(4));
  const [stats, setStats] = useState<QueueStats>({
    totalTasks: 0,
    activeTasks: 0,
    waitingTasks: 0,
    averageWaitTime: 0,
    workerUtilization: 0,
  });
  const [workers, setWorkers] = useState<WorkerInfo[]>([]);
  const [taskProgress, setTaskProgress] = useState<Map<string, number>>(
    new Map()
  );

  useEffect(() => {
    const updateInterval = setInterval(() => {
      setStats(scheduler.getQueueStats());
      setWorkers(scheduler.getWorkerStats());
    }, 1000);

    scheduler.on('taskProgress', progress => {
      setTaskProgress(prev =>
        new Map(prev).set(progress.taskId, progress.progress)
      );
    });

    return () => {
      clearInterval(updateInterval);
      scheduler.removeAllListeners();
    };
  }, [scheduler]);

  const createSampleTasks = async () => {
    const tasks: AnalysisTask[] = [
      {
        id: 'theme-1',
        type: 'theme',
        priority: 3,
        content: 'Analyze main themes',
        estimatedComplexity: 2,
      },
      {
        id: 'character-1',
        type: 'character',
        priority: 2,
        content: 'Character relationship analysis',
        dependencies: ['theme-1'],
        estimatedComplexity: 1,
      },
      {
        id: 'style-1',
        type: 'style',
        priority: 1,
        content: 'Writing style analysis',
        dependencies: ['character-1'],
        estimatedComplexity: 1,
      },
    ];

    await Promise.all(tasks.map(task => scheduler.scheduleTask(task)));
  };

  return (
    <div className="task-scheduler-demo">
      <div className="control-panel">
        <h2>Task Queue Manager</h2>
        <button onClick={createSampleTasks}>Create Sample Tasks</button>
        <button onClick={() => scheduler.clearQueue()}>Clear Queue</button>
      </div>

      <div className="stats-panel">
        <div className="queue-stats">
          <h3>Queue Statistics</h3>
          <div className="stat-row">
            <span>Active Tasks:</span>
            <span>{stats.activeTasks}</span>
          </div>
          <div className="stat-row">
            <span>Waiting Tasks:</span>
            <span>{stats.waitingTasks}</span>
          </div>
          <div className="stat-row">
            <span>Average Wait Time:</span>
            <span>{stats.averageWaitTime.toFixed(2)}s</span>
          </div>
          <div className="stat-row">
            <span>Worker Utilization:</span>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${stats.workerUtilization}%` }}
              />
            </div>
            <span>{stats.workerUtilization.toFixed(0)}%</span>
          </div>
        </div>

        <div className="worker-stats">
          <h3>Worker Pool</h3>
          <div className="worker-grid">
            {workers.map(worker => (
              <div key={worker.id} className={`worker-card ${worker.status}`}>
                <div className="worker-header">
                  <span className="worker-id">{worker.id}</span>
                  <span className={`worker-status ${worker.status}`}>
                    {worker.status}
                  </span>
                </div>
                <div className="worker-metrics">
                  <div>Tasks: {worker.performance.taskCount}</div>
                  <div>
                    Success: {(worker.performance.successRate * 100).toFixed(0)}
                    %
                  </div>
                  <div>
                    Avg Time:{' '}
                    {(worker.performance.averageProcessingTime / 1000).toFixed(
                      2
                    )}
                    s
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="task-progress">
          <h3>Task Progress</h3>
          {Array.from(taskProgress.entries()).map(([taskId, progress]) => (
            <div key={taskId} className="task-progress-row">
              <span>{taskId}</span>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span>{progress.toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .task-scheduler-demo {
          padding: 20px;
          background: #f8f9fa;
          border-radius: 8px;
        }

        .control-panel {
          margin-bottom: 20px;
        }

        .control-panel button {
          margin-right: 10px;
          padding: 8px 16px;
          background: #4a90e2;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }

        .control-panel button:hover {
          background: #357abd;
        }

        .stats-panel {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
        }

        .queue-stats,
        .worker-stats,
        .task-progress {
          background: white;
          padding: 16px;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .stat-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 8px 0;
        }

        .progress-bar {
          flex: 1;
          height: 8px;
          background: #e9ecef;
          border-radius: 4px;
          margin: 0 10px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: #4a90e2;
          transition: width 0.3s ease;
        }

        .worker-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .worker-card {
          padding: 12px;
          border-radius: 6px;
          border: 1px solid #e9ecef;
        }

        .worker-card.idle {
          background: #e8f5e9;
        }

        .worker-card.busy {
          background: #fff3e0;
        }

        .worker-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .worker-status {
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 12px;
        }

        .worker-status.idle {
          background: #4caf50;
          color: white;
        }

        .worker-status.busy {
          background: #ff9800;
          color: white;
        }

        .worker-metrics {
          font-size: 14px;
          color: #666;
        }

        .task-progress-row {
          display: flex;
          align-items: center;
          margin: 8px 0;
        }

        .task-progress-row span {
          min-width: 100px;
        }
      `}</style>
    </div>
  );
};
