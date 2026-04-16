import React, { useCallback, useState } from 'react';
import { asvsConfig } from '../config/asvsConfig';
import {
  ASVSEngine,
  ASVSResults,
  ASVSVerificationEvent,
  ASVSVerificationResult,
} from '../engines/ASVSEngine';

interface RequirementItemProps {
  id: string;
  category: string;
  level: number;
  description: string;
  status?: 'passed' | 'failed' | 'skipped';
  toolResults?: {
    [key: string]: {
      status: 'passed' | 'failed' | 'error';
      findings: Array<{
        severity: 'critical' | 'high' | 'medium' | 'low';
        description: string;
        location?: string;
        evidence?: string;
      }>;
      error?: string;
    };
  };
}

const RequirementItem: React.FC<RequirementItemProps> = ({
  id,
  category,
  level,
  description,
  status,
  toolResults,
}) => {
  const [expanded, setExpanded] = useState(false);

  const statusColors = {
    passed: 'bg-green-500',
    failed: 'bg-red-500',
    skipped: 'bg-gray-500',
  };

  const severityColors = {
    critical: 'text-red-600',
    high: 'text-orange-600',
    medium: 'text-yellow-600',
    low: 'text-blue-600',
  };

  return (
    <div className="p-4 border-b last:border-b-0">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <span className="font-mono text-sm text-gray-600">{id}</span>
          <h3 className="font-medium">{description}</h3>
        </div>
        <div className="flex items-center space-x-4">
          <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
            Level {level}
          </span>
          {status && (
            <div className="flex items-center space-x-2">
              <span className={`w-3 h-3 rounded-full ${statusColors[status]}`} />
              <span className="text-sm capitalize">{status}</span>
            </div>
          )}
          {toolResults && Object.keys(toolResults).length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              {expanded ? 'Hide Details' : 'Show Details'}
            </button>
          )}
        </div>
      </div>
      {expanded && toolResults && (
        <div className="mt-4 space-y-4">
          {Object.entries(toolResults).map(([toolId, result]) => (
            <div key={toolId} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">{asvsConfig.tools[toolId].name}</h4>
                <div className="flex items-center space-x-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      result.status === 'passed'
                        ? 'bg-green-500'
                        : result.status === 'failed'
                        ? 'bg-red-500'
                        : 'bg-yellow-500'
                    }`}
                  />
                  <span className="text-sm capitalize">{result.status}</span>
                </div>
              </div>
              {result.findings.length > 0 && (
                <div className="space-y-2">
                  {result.findings.map((finding, index) => (
                    <div key={index} className="text-sm">
                      <div className="flex items-center space-x-2">
                        <span className={`font-medium ${severityColors[finding.severity]}`}>
                          {finding.severity.toUpperCase()}
                        </span>
                        <span>{finding.description}</span>
                      </div>
                      {finding.location && (
                        <div className="text-gray-600 mt-1">Location: {finding.location}</div>
                      )}
                      {finding.evidence && (
                        <pre className="text-xs bg-gray-100 p-2 mt-1 rounded">
                          {finding.evidence}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {result.error && <div className="text-sm text-red-600 mt-2">{result.error}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

interface CategorySectionProps {
  id: string;
  name: string;
  description: string;
  requirements: ASVSVerificationResult[];
  summary: {
    total: number;
    passed: number;
    failed: number;
    skipped: number;
  };
}

const CategorySection: React.FC<CategorySectionProps> = ({
  id,
  name,
  description,
  requirements,
  summary,
}) => {
  const progress = ((summary.passed + summary.skipped) / summary.total) * 100;

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="bg-gray-50 p-4">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h2 className="text-lg font-semibold">
              {id} - {name}
            </h2>
            <p className="text-sm text-gray-600">{description}</p>
          </div>
          <div className="text-sm">
            <span className="text-green-600">{summary.passed} passed</span>
            {' • '}
            <span className="text-red-600">{summary.failed} failed</span>
            {' • '}
            <span className="text-gray-600">{summary.skipped} skipped</span>
          </div>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <div className="divide-y">
        {requirements.map(req => (
          <RequirementItem
            key={req.id}
            id={req.id}
            category={req.category}
            level={req.level}
            description={req.description}
            status={req.status}
            toolResults={req.toolResults}
          />
        ))}
      </div>
    </div>
  );
};

export const ASVSView: React.FC = () => {
  const [results, setResults] = useState<ASVSResults | null>(null);
  const [events, setEvents] = useState<ASVSVerificationEvent[]>([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetLevel, setTargetLevel] = useState(1);

  const handleEvent = useCallback((event: ASVSVerificationEvent) => {
    setEvents(prev => [...prev, event]);
  }, []);

  const startVerification = useCallback(async () => {
    setIsVerifying(true);
    setError(null);
    setEvents([]);
    setResults(null);

    try {
      const engine = new ASVSEngine(asvsConfig, targetLevel, handleEvent);
      const verificationResults = await engine.verify();
      setResults(verificationResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsVerifying(false);
    }
  }, [targetLevel, handleEvent]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">OWASP ASVS Verification</h1>
          <p className="text-gray-600">Version {asvsConfig.version}</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={targetLevel}
            onChange={e => setTargetLevel(Number(e.target.value))}
            className="px-3 py-2 border rounded-lg"
            disabled={isVerifying}
          >
            {Object.entries(asvsConfig.levels).map(([level, { name }]) => (
              <option key={level} value={level}>
                {name}
              </option>
            ))}
          </select>
          <button
            onClick={startVerification}
            disabled={isVerifying}
            className={`px-4 py-2 rounded-lg ${
              isVerifying
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            {isVerifying ? 'Verifying...' : 'Start Verification'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {results?.metadata && (
        <div className="mb-6 p-4 bg-gray-100 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Verification Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Total Requirements</p>
              <p className="font-medium">{results.summary.total}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Passed</p>
              <p className="font-medium text-green-600">{results.summary.passed}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Failed</p>
              <p className="font-medium text-red-600">{results.summary.failed}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Skipped</p>
              <p className="font-medium text-gray-600">{results.summary.skipped}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-600">Duration</p>
            <p className="font-medium">{(results.metadata.totalDuration! / 1000).toFixed(2)}s</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {results &&
          asvsConfig.categories.map(category => {
            const categoryRequirements = Object.values(results.requirements).filter(
              req => req.category === category.id
            );
            return (
              <CategorySection
                key={category.id}
                id={category.id}
                name={category.name}
                description={category.description}
                requirements={categoryRequirements}
                summary={results.summary.byCategory[category.id]}
              />
            );
          })}
      </div>

      {events.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-4">Verification Log</h2>
          <div className="bg-gray-100 p-4 rounded-lg max-h-96 overflow-y-auto">
            {events.map((event, index) => (
              <div key={index} className="text-sm mb-2">
                <span className="text-gray-500">
                  {new Date(event.timestamp).toISOString().split('T')[1].split('.')[0]}
                </span>
                {' - '}
                <span className="font-medium">{event.type}</span>
                {event.category && <span> - Category: {event.category}</span>}
                {event.requirement && <span> - Requirement: {event.requirement}</span>}
                {event.tool && <span> - Tool: {event.tool}</span>}
                {event.message && <span className="text-red-500"> - {event.message}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
