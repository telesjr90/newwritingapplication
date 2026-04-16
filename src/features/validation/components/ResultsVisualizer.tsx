import { Chart } from 'chart.js/auto';
import React from 'react';
import { DramaticaStoryFile } from '../../../integrations/dramatica/types/dramatica.types';
import { ValidationResult } from '../services/validationService';

interface ResultsVisualizerProps {
  validationResult: ValidationResult;
  dramaticaFile: DramaticaStoryFile;
}

export const ResultsVisualizer: React.FC<ResultsVisualizerProps> = ({
  validationResult,
  dramaticaFile
}) => {
  const metricsChartRef = React.useRef<HTMLCanvasElement>(null);
  const issuesChartRef = React.useRef<HTMLCanvasElement>(null);
  const [selectedMetric, setSelectedMetric] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (metricsChartRef.current) {
      const ctx = metricsChartRef.current.getContext('2d');
      if (ctx) {
        new Chart(ctx, {
          type: 'radar',
          data: {
            labels: [
              'Throughline Completeness',
              'Character Development',
              'Thematic Coherence',
              'Plot Progression'
            ],
            datasets: [{
              label: 'Validation Metrics',
              data: [
                validationResult.metrics.throughlineCompleteness * 100,
                validationResult.metrics.characterDevelopment * 100,
                validationResult.metrics.thematicCoherence * 100,
                validationResult.metrics.plotProgression * 100
              ],
              backgroundColor: 'rgba(59, 130, 246, 0.2)',
              borderColor: 'rgb(59, 130, 246)',
              borderWidth: 2,
              pointBackgroundColor: 'rgb(59, 130, 246)'
            }]
          },
          options: {
            scales: {
              r: {
                beginAtZero: true,
                max: 100,
                ticks: {
                  stepSize: 20
                }
              }
            },
            plugins: {
              legend: {
                display: false
              }
            }
          }
        });
      }
    }

    if (issuesChartRef.current) {
      const ctx = issuesChartRef.current.getContext('2d');
      if (ctx) {
        const issueTypes = ['error', 'warning', 'info'];
        const structuralCounts = issueTypes.map(type =>
          validationResult.structuralIssues.filter(issue => issue.type === type).length
        );
        const dramaticaCounts = issueTypes.map(type =>
          validationResult.dramaticaIssues.filter(issue => issue.type === type).length
        );

        new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Errors', 'Warnings', 'Info'],
            datasets: [
              {
                label: 'Structural Issues',
                data: structuralCounts,
                backgroundColor: 'rgba(59, 130, 246, 0.5)'
              },
              {
                label: 'Dramatica Issues',
                data: dramaticaCounts,
                backgroundColor: 'rgba(139, 92, 246, 0.5)'
              }
            ]
          },
          options: {
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  stepSize: 1
                }
              }
            },
            plugins: {
              legend: {
                position: 'top'
              }
            }
          }
        });
      }
    }
  }, [validationResult]);

  const renderMetricDetails = (metricName: string) => {
    const getMetricValue = () => {
      switch (metricName) {
        case 'Throughline Completeness':
          return validationResult.metrics.throughlineCompleteness;
        case 'Character Development':
          return validationResult.metrics.characterDevelopment;
        case 'Thematic Coherence':
          return validationResult.metrics.thematicCoherence;
        case 'Plot Progression':
          return validationResult.metrics.plotProgression;
        default:
          return 0;
      }
    };

    const getMetricDetails = () => {
      switch (metricName) {
        case 'Throughline Completeness':
          return {
            items: Object.entries(dramaticaFile.storyform.throughlines).map(([key, value]) => ({
              label: key,
              value: value ? 'Defined' : 'Missing'
            }))
          };
        case 'Character Development':
          return {
            items: dramaticaFile.characters.map(char => ({
              label: char.name,
              value: char.archetype || 'No Archetype'
            }))
          };
        case 'Thematic Coherence':
          return {
            items: [
              { label: 'Problem', value: dramaticaFile.storyform.problem || 'Not defined' },
              { label: 'Solution', value: dramaticaFile.storyform.solution || 'Not defined' },
              { label: 'Themes', value: dramaticaFile.themes?.length || 0 }
            ]
          };
        case 'Plot Progression':
          return {
            items: [
              { label: 'Catalyst', value: dramaticaFile.storyform.catalyst || 'Not defined' },
              { label: 'Inhibitor', value: dramaticaFile.storyform.inhibitor || 'Not defined' }
            ]
          };
        default:
          return { items: [] };
      }
    };

    const details = getMetricDetails();

    return (
      <div className="mt-4 bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h3 className="font-medium text-lg mb-2">{metricName}</h3>
        <div className="flex items-center mb-4">
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-blue-600 h-2.5 rounded-full"
              style={{ width: `${getMetricValue() * 100}%` }}
            />
          </div>
          <span className="ml-2 text-sm font-medium">
            {(getMetricValue() * 100).toFixed(1)}%
          </span>
        </div>
        <div className="space-y-2">
          {details.items.map((item, index) => (
            <div key={index} className="flex justify-between items-center text-sm">
              <span className="text-gray-600">{item.label}</span>
              <span className="font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Metrics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h2 className="text-lg font-medium mb-4">Validation Metrics</h2>
          <canvas ref={metricsChartRef} />
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h2 className="text-lg font-medium mb-4">Issue Distribution</h2>
          <canvas ref={issuesChartRef} />
        </div>
      </div>

      {/* Metric Selection */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['Throughline Completeness', 'Character Development', 'Thematic Coherence', 'Plot Progression'].map(metric => (
          <button
            key={metric}
            onClick={() => setSelectedMetric(selectedMetric === metric ? null : metric)}
            className={`p-4 rounded-lg border text-left transition-colors ${
              selectedMetric === metric
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <h3 className="font-medium text-sm">{metric}</h3>
          </button>
        ))}
      </div>

      {/* Selected Metric Details */}
      {selectedMetric && renderMetricDetails(selectedMetric)}

      {/* Issues Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h2 className="text-lg font-medium mb-4">Validation Issues</h2>
        <div className="space-y-4">
          {validationResult.structuralIssues.length + validationResult.dramaticaIssues.length === 0 ? (
            <p className="text-green-600">No issues found</p>
          ) : (
            <>
              {validationResult.structuralIssues.length > 0 && (
                <div>
                  <h3 className="font-medium text-sm text-gray-500 mb-2">
                    Structural Issues
                  </h3>
                  <div className="space-y-2">
                    {validationResult.structuralIssues.map((issue, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg ${
                          issue.type === 'error'
                            ? 'bg-red-50'
                            : issue.type === 'warning'
                            ? 'bg-yellow-50'
                            : 'bg-blue-50'
                        }`}
                      >
                        <div className="font-medium">{issue.message}</div>
                        <div className="text-sm mt-1">{issue.suggestion}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {validationResult.dramaticaIssues.length > 0 && (
                <div>
                  <h3 className="font-medium text-sm text-gray-500 mb-2">
                    Dramatica Issues
                  </h3>
                  <div className="space-y-2">
                    {validationResult.dramaticaIssues.map((issue, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg ${
                          issue.type === 'error'
                            ? 'bg-red-50'
                            : issue.type === 'warning'
                            ? 'bg-yellow-50'
                            : 'bg-blue-50'
                        }`}
                      >
                        <div className="font-medium">{issue.message}</div>
                        <div className="text-sm mt-1">{issue.suggestion}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
