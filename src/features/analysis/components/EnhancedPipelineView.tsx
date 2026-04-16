import React, { useCallback, useState } from 'react';
import { enhancedPipeline } from '../config/enhancedPipeline';
import {
  EnhancedPipelineEngine,
  PipelineEvent,
  PipelineResults,
} from '../engines/EnhancedPipelineEngine';

interface StageProgressProps {
  stageName: string;
  tasks: {
    [key: string]: {
      duration: number;
      status: 'completed' | 'failed';
      error?: string;
    };
  };
  totalTasks: number;
}

const StageProgress: React.FC<StageProgressProps> = ({ stageName, tasks, totalTasks }) => {
  const completedTasks = Object.values(tasks).filter(t => t.status === 'completed').length;
  const failedTasks = Object.values(tasks).filter(t => t.status === 'failed').length;
  const progress = (completedTasks / totalTasks) * 100;

  return (
    <div className="mb-4 p-4 border rounded-lg bg-white shadow-sm">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-semibold">{stageName}</h3>
        <span className="text-sm text-gray-600">
          {completedTasks}/{totalTasks} tasks completed
        </span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            failedTasks > 0 ? 'bg-red-500' : 'bg-green-500'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
      {failedTasks > 0 && (
        <div className="mt-2 text-sm text-red-500">
          {failedTasks} task{failedTasks > 1 ? 's' : ''} failed
        </div>
      )}
    </div>
  );
};

interface TaskItemProps {
  name: string;
  status?: 'completed' | 'failed';
  duration?: number;
  error?: string;
}

const TaskItem: React.FC<TaskItemProps> = ({ name, status, duration, error }) => {
  return (
    <div className="flex items-center p-2 border-b last:border-b-0">
      <div className="flex-1">
        <div className="flex items-center">
          <span className="mr-2">
            {status === 'completed' && (
              <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            {status === 'failed' && (
              <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </span>
          <span className={status === 'failed' ? 'text-red-600' : ''}>{name}</span>
        </div>
        {error && <div className="text-sm text-red-500 mt-1">{error}</div>}
      </div>
      {duration && <div className="text-sm text-gray-500">{(duration / 1000).toFixed(2)}s</div>}
    </div>
  );
};

export const EnhancedPipelineView: React.FC = () => {
  const [results, setResults] = useState<PipelineResults | null>(null);
  const [events, setEvents] = useState<PipelineEvent[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEvent = useCallback((event: PipelineEvent) => {
    setEvents(prev => [...prev, event]);
  }, []);

  const runPipeline = useCallback(async () => {
    setIsRunning(true);
    setError(null);
    setEvents([]);
    setResults(null);

    try {
      const engine = new EnhancedPipelineEngine(enhancedPipeline, handleEvent);
      const pipelineResults = await engine.execute();
      setResults(pipelineResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsRunning(false);
    }
  }, [handleEvent]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Enhanced Pipeline</h1>
        <button
          onClick={runPipeline}
          disabled={isRunning}
          className={`px-4 py-2 rounded-lg ${
            isRunning
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          {isRunning ? 'Running...' : 'Run Pipeline'}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {results?.metadata && (
        <div className="mb-6 p-4 bg-gray-100 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Pipeline Summary</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Total Duration</p>
              <p className="font-medium">{(results.metadata.totalDuration / 1000).toFixed(2)}s</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Memory Usage</p>
              <p className="font-medium">
                {(results.metadata.memoryUsage / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {enhancedPipeline.stages.map(stage => (
          <div key={stage.id} className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 p-4">
              <StageProgress
                stageName={stage.name}
                tasks={results?.metadata?.stageResults[stage.id]?.tasks || {}}
                totalTasks={stage.tasks.length}
              />
            </div>
            <div className="divide-y">
              {stage.tasks.map(task => (
                <TaskItem
                  key={task.id}
                  name={task.name}
                  status={results?.metadata?.stageResults[stage.id]?.tasks[task.id]?.status}
                  duration={results?.metadata?.stageResults[stage.id]?.tasks[task.id]?.duration}
                  error={results?.metadata?.stageResults[stage.id]?.tasks[task.id]?.error}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {events.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-4">Event Log</h2>
          <div className="bg-gray-100 p-4 rounded-lg max-h-60 overflow-y-auto">
            {events.map((event, index) => (
              <div key={index} className="text-sm mb-2">
                <span className="text-gray-500">
                  {new Date(event.timestamp).toISOString().split('T')[1].split('.')[0]}
                </span>
                {' - '}
                <span className="font-medium">{event.type}</span>
                {' - '}
                <span>{event.stage}</span>
                {event.task && <span> - {event.task}</span>}
                {event.message && <span className="text-red-500"> - {event.message}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
