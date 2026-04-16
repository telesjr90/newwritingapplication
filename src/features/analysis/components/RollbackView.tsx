import React, { useCallback, useState } from 'react';
import { rollbackConfig } from '../config/rollbackConfig';
import { RollbackEngine, RollbackEvent, RollbackResults } from '../engines/RollbackEngine';

interface TriggerItemProps {
  name: string;
  condition: string;
  threshold: number;
  unit?: string;
  priority: string;
  triggered?: boolean;
}

const TriggerItem: React.FC<TriggerItemProps> = ({
  name,
  condition,
  threshold,
  unit,
  priority,
  triggered,
}) => {
  const priorityColors = {
    critical: 'bg-red-100 text-red-800',
    high: 'bg-orange-100 text-orange-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-blue-100 text-blue-800',
  };

  return (
    <div className="flex items-center p-4 border-b last:border-b-0">
      <div className="flex-1">
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs ${priorityColors[priority]}`}>
            {priority}
          </span>
          <h3 className="font-medium">{name}</h3>
          {triggered && <span className="ml-2 text-red-600 text-sm">(Triggered)</span>}
        </div>
        <p className="text-sm text-gray-600 mt-1">
          {condition} ({threshold}
          {unit})
        </p>
      </div>
    </div>
  );
};

interface ProcedureItemProps {
  name: string;
  description: string;
  priority: string;
  requiresApproval: boolean;
  status?: 'completed' | 'failed' | 'pending' | 'skipped';
  duration?: number;
  error?: string;
  retries?: number;
}

const ProcedureItem: React.FC<ProcedureItemProps> = ({
  name,
  description,
  priority,
  requiresApproval,
  status,
  duration,
  error,
  retries,
}) => {
  const statusColors = {
    completed: 'bg-green-500',
    failed: 'bg-red-500',
    pending: 'bg-yellow-500',
    skipped: 'bg-gray-500',
  };

  return (
    <div className="p-4 border-b last:border-b-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h3 className="font-medium">{name}</h3>
          {requiresApproval && (
            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
              Requires Approval
            </span>
          )}
        </div>
        {status && (
          <div className="flex items-center space-x-2">
            <span className={`w-3 h-3 rounded-full ${statusColors[status]}`} />
            <span className="text-sm capitalize">{status}</span>
          </div>
        )}
      </div>
      <p className="text-sm text-gray-600 mt-1">{description}</p>
      {status && (
        <div className="mt-2 text-sm">
          {duration && (
            <span className="text-gray-600">Duration: {(duration / 1000).toFixed(2)}s</span>
          )}
          {retries && retries > 0 && (
            <span className="ml-4 text-yellow-600">Retries: {retries}</span>
          )}
          {error && <div className="text-red-600 mt-1">{error}</div>}
        </div>
      )}
    </div>
  );
};

export const RollbackView: React.FC = () => {
  const [results, setResults] = useState<RollbackResults | null>(null);
  const [events, setEvents] = useState<RollbackEvent[]>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEvent = useCallback((event: RollbackEvent) => {
    setEvents(prev => [...prev, event]);
  }, []);

  const evaluateMetrics = useCallback(async () => {
    setIsEvaluating(true);
    setError(null);
    setEvents([]);
    setResults(null);

    try {
      const engine = new RollbackEngine(rollbackConfig, handleEvent);

      // Simulate metrics for demonstration
      const metrics = {
        coverage: 80, // Below 85% threshold
        regression: 25, // Above 20% threshold
        severity: 'critical',
      };

      const shouldRollback = await engine.evaluateTriggers(metrics);

      if (shouldRollback) {
        const rollbackResults = await engine.executeRollback();
        setResults(rollbackResults);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsEvaluating(false);
    }
  }, [handleEvent]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Rollback System</h1>
        <button
          onClick={evaluateMetrics}
          disabled={isEvaluating}
          className={`px-4 py-2 rounded-lg ${
            isEvaluating
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          {isEvaluating ? 'Evaluating...' : 'Evaluate Metrics'}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border rounded-lg overflow-hidden">
          <div className="bg-gray-50 p-4 border-b">
            <h2 className="text-lg font-semibold">Rollback Triggers</h2>
          </div>
          <div>
            {rollbackConfig.triggers.map(trigger => (
              <TriggerItem
                key={trigger.id}
                name={trigger.name}
                condition={trigger.condition}
                threshold={trigger.threshold}
                unit={trigger.unit}
                priority={trigger.priority}
                triggered={results?.triggeredBy.includes(trigger.id)}
              />
            ))}
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <div className="bg-gray-50 p-4 border-b">
            <h2 className="text-lg font-semibold">Rollback Procedures</h2>
          </div>
          <div>
            {rollbackConfig.procedures.map(procedure => (
              <ProcedureItem
                key={procedure.id}
                name={procedure.name}
                description={procedure.description}
                priority={procedure.priority}
                requiresApproval={procedure.requiresApproval}
                status={results?.procedures[procedure.id]?.status}
                duration={results?.procedures[procedure.id]?.duration}
                error={results?.procedures[procedure.id]?.error}
                retries={results?.procedures[procedure.id]?.retries}
              />
            ))}
          </div>
        </div>
      </div>

      {results?.metadata && (
        <div className="mt-6 p-4 bg-gray-100 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Rollback Summary</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Total Duration</p>
              <p className="font-medium">{(results.metadata.totalDuration! / 1000).toFixed(2)}s</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p
                className={`font-medium ${
                  results.metadata.success ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {results.metadata.success ? 'Successful' : 'Failed'}
              </p>
            </div>
          </div>
        </div>
      )}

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
                {event.trigger && <span> - Trigger: {event.trigger}</span>}
                {event.procedure && <span> - Procedure: {event.procedure}</span>}
                {event.message && <span className="text-red-500"> - {event.message}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
