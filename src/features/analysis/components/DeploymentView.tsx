import React, { useCallback, useState } from 'react';
import { deploymentConfig } from '../config/deploymentConfig';
import { rollbackConfig } from '../config/rollbackConfig';
import { DeploymentEngine, DeploymentEvent, DeploymentResults } from '../engines/DeploymentEngine';
import { RollbackEngine } from '../engines/RollbackEngine';

interface StageProgressProps {
  name: string;
  percentage: number;
  status?: 'completed' | 'failed' | 'pending' | 'skipped';
  metrics?: {
    errorRate: number;
    responseTime: number;
    throughput: number;
    apdexScore: number;
    cpuUsage: number;
    memoryUsage: number;
  };
  error?: string;
}

const StageProgress: React.FC<StageProgressProps> = ({
  name,
  percentage,
  status,
  metrics,
  error,
}) => {
  const statusColors = {
    completed: 'bg-green-500',
    failed: 'bg-red-500',
    pending: 'bg-yellow-500',
    skipped: 'bg-gray-500',
  };

  return (
    <div className="p-4 border-b last:border-b-0">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <h3 className="font-medium">{name}</h3>
          <span className="text-sm text-gray-600">({percentage}%)</span>
        </div>
        {status && (
          <div className="flex items-center space-x-2">
            <span className={`w-3 h-3 rounded-full ${statusColors[status]}`} />
            <span className="text-sm capitalize">{status}</span>
          </div>
        )}
      </div>
      {metrics && (
        <div className="grid grid-cols-3 gap-4 text-sm mt-2">
          <div>
            <p className="text-gray-600">Error Rate</p>
            <p className="font-medium">{metrics.errorRate}%</p>
          </div>
          <div>
            <p className="text-gray-600">Response Time</p>
            <p className="font-medium">{metrics.responseTime}ms</p>
          </div>
          <div>
            <p className="text-gray-600">Throughput</p>
            <p className="font-medium">{metrics.throughput}/s</p>
          </div>
          <div>
            <p className="text-gray-600">Apdex Score</p>
            <p className="font-medium">{metrics.apdexScore}</p>
          </div>
          <div>
            <p className="text-gray-600">CPU Usage</p>
            <p className="font-medium">{metrics.cpuUsage}%</p>
          </div>
          <div>
            <p className="text-gray-600">Memory Usage</p>
            <p className="font-medium">{metrics.memoryUsage}%</p>
          </div>
        </div>
      )}
      {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
    </div>
  );
};

interface QualityGateProps {
  name: string;
  tool: string;
  threshold: number;
  blocking: boolean;
  status?: 'passed' | 'failed' | 'pending' | 'skipped';
  value?: number;
  error?: string;
}

const QualityGate: React.FC<QualityGateProps> = ({
  name,
  tool,
  threshold,
  blocking,
  status,
  value,
  error,
}) => {
  const statusColors = {
    passed: 'bg-green-500',
    failed: 'bg-red-500',
    pending: 'bg-yellow-500',
    skipped: 'bg-gray-500',
  };

  return (
    <div className="p-4 border-b last:border-b-0">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <h3 className="font-medium">{name}</h3>
          {blocking && (
            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">Blocking</span>
          )}
        </div>
        {status && (
          <div className="flex items-center space-x-2">
            <span className={`w-3 h-3 rounded-full ${statusColors[status]}`} />
            <span className="text-sm capitalize">{status}</span>
          </div>
        )}
      </div>
      <div className="text-sm text-gray-600">
        <p>Tool: {tool}</p>
        <p>
          Threshold: {threshold}
          {value !== undefined && ` (Current: ${value})`}
        </p>
      </div>
      {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
    </div>
  );
};

interface ABTestProps {
  name: string;
  variants: { id: string; name: string; weight: number }[];
  metrics: string[];
  status?: 'running' | 'completed' | 'failed';
  results?: {
    variant: string;
    metrics: {
      [key: string]: number;
    };
  }[];
}

const ABTest: React.FC<ABTestProps> = ({ name, variants, metrics, status, results }) => {
  const statusColors = {
    running: 'bg-blue-500',
    completed: 'bg-green-500',
    failed: 'bg-red-500',
  };

  return (
    <div className="p-4 border-b last:border-b-0">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-medium">{name}</h3>
        {status && (
          <div className="flex items-center space-x-2">
            <span className={`w-3 h-3 rounded-full ${statusColors[status]}`} />
            <span className="text-sm capitalize">{status}</span>
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-600 mb-1">Variants</p>
          <div className="space-y-1">
            {variants.map(variant => (
              <div key={variant.id} className="text-sm">
                {variant.name} ({variant.weight}%)
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm text-gray-600 mb-1">Metrics</p>
          <div className="space-y-1">
            {metrics.map(metric => (
              <div key={metric} className="text-sm">
                {metric}
              </div>
            ))}
          </div>
        </div>
      </div>
      {results && (
        <div className="mt-4">
          <p className="text-sm text-gray-600 mb-2">Results</p>
          <div className="space-y-2">
            {results.map(result => (
              <div key={result.variant} className="text-sm">
                <p className="font-medium">{result.variant}</p>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(result.metrics).map(([key, value]) => (
                    <div key={key}>
                      {key}: {value}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const DeploymentView: React.FC = () => {
  const [results, setResults] = useState<DeploymentResults | null>(null);
  const [events, setEvents] = useState<DeploymentEvent[]>([]);
  const [isDeploying, setIsDeploying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEvent = useCallback((event: DeploymentEvent) => {
    setEvents(prev => [...prev, event]);
  }, []);

  const startDeployment = useCallback(async () => {
    setIsDeploying(true);
    setError(null);
    setEvents([]);
    setResults(null);

    try {
      const rollbackEngine = new RollbackEngine(rollbackConfig, event => {
        handleEvent({
          ...event,
          type: 'error',
          message: `Rollback event: ${event.type}`,
          timestamp: performance.now(),
        });
      });

      const engine = new DeploymentEngine(deploymentConfig, handleEvent, rollbackEngine);
      const deploymentResults = await engine.deploy();
      setResults(deploymentResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsDeploying(false);
    }
  }, [handleEvent]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Deployment Pipeline</h1>
        <button
          onClick={startDeployment}
          disabled={isDeploying}
          className={`px-4 py-2 rounded-lg ${
            isDeploying
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
        >
          {isDeploying ? 'Deploying...' : 'Start Deployment'}
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 p-4 border-b">
              <h2 className="text-lg font-semibold">Quality Gates</h2>
            </div>
            <div>
              {deploymentConfig.qualityGates.map(gate => (
                <QualityGate
                  key={gate.id}
                  name={gate.name}
                  tool={gate.tool}
                  threshold={gate.threshold}
                  blocking={gate.blocking}
                  status={results?.qualityGates[gate.id]?.status}
                  value={results?.qualityGates[gate.id]?.value}
                  error={results?.qualityGates[gate.id]?.error}
                />
              ))}
            </div>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 p-4 border-b">
              <h2 className="text-lg font-semibold">A/B Tests</h2>
            </div>
            <div>
              {deploymentConfig.abTesting.map(test => (
                <ABTest
                  key={test.id}
                  name={test.name}
                  variants={test.variants}
                  metrics={test.metrics}
                  status={results?.abTests[test.id]?.status}
                  results={results?.abTests[test.id]?.results}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 p-4 border-b">
              <h2 className="text-lg font-semibold">Deployment Stages</h2>
            </div>
            <div>
              {deploymentConfig.stages.map(stage => (
                <StageProgress
                  key={stage.name}
                  name={stage.name}
                  percentage={stage.percentage}
                  status={results?.stages[stage.name]?.status}
                  metrics={results?.stages[stage.name]?.metrics}
                  error={results?.stages[stage.name]?.error}
                />
              ))}
            </div>
          </div>

          {events.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-gray-50 p-4 border-b">
                <h2 className="text-lg font-semibold">Event Log</h2>
              </div>
              <div className="p-4 max-h-96 overflow-y-auto">
                {events.map((event, index) => (
                  <div key={index} className="text-sm mb-2">
                    <span className="text-gray-500">
                      {new Date(event.timestamp).toISOString().split('T')[1].split('.')[0]}
                    </span>
                    {' - '}
                    <span className="font-medium">{event.type}</span>
                    {event.stage && <span> - Stage: {event.stage}</span>}
                    {event.percentage && <span> ({event.percentage}%)</span>}
                    {event.qualityGate && <span> - Gate: {event.qualityGate}</span>}
                    {event.metric && (
                      <span>
                        {' - '}
                        {event.metric}: {event.value} (threshold: {event.threshold})
                      </span>
                    )}
                    {event.message && <span className="text-red-500"> - {event.message}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
