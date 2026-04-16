import React, { useState } from 'react';

// Import analysis components

// Import analysis types

// Import analysis services

// Import middleware
import { useContentProcessor } from '../middleware/analysis/ContentProcessor';
import { useTaskManager } from '../middleware/analysis/TaskManager';
import { useFeedbackCollector } from '../middleware/feedback/FeedbackCollector';

// Import types
import { DashboardMetric, DashboardSection } from '../types';

interface AnalysisDashboardProps {
  onMetricClick?: (metric: DashboardMetric) => void;
  onSectionClick?: (section: DashboardSection) => void;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  onMetricClick,
  onSectionClick,
}) => {
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const taskManager = useTaskManager();
  const contentProcessor = useContentProcessor();
  const feedbackCollector = useFeedbackCollector();

  const handleMetricToggle = (label: string) => {
    setSelectedMetrics(prev =>
      prev.includes(label) ? prev.filter(m => m !== label) : [...prev, label]
    );
    onMetricClick?.(sections.flatMap(s => s.metrics).find(m => m.label === label)!);
  };

  const handleSectionClick = (section: DashboardSection) => {
    onSectionClick?.(section);
  };

  const sections: DashboardSection[] = [
    {
      title: 'Analysis Performance',
      metrics: [
        {
          label: 'Processing Time',
          value: taskManager.getAverageProcessingTime(),
          unit: 'ms',
          trend: 'down',
          description: 'Average time to process content',
        },
        {
          label: 'Success Rate',
          value: taskManager.getSuccessRate() * 100,
          unit: '%',
          trend: 'up',
          description: 'Percentage of successful analyses',
        },
        {
          label: 'Queue Size',
          value: taskManager.getQueueSize(),
          trend: 'neutral',
          description: 'Current number of pending tasks',
        },
        {
          label: 'Memory Usage',
          value: contentProcessor.getMemoryUsage(),
          unit: 'MB',
          trend: 'neutral',
          description: 'Current memory consumption',
        },
      ],
      chart: {
        data: taskManager.getPerformanceHistory(),
        type: 'line',
        groupBy: 'hour',
      },
    },
    {
      title: 'Content Analysis',
      metrics: [
        {
          label: 'Content Score',
          value: contentProcessor.getAverageScore(),
          trend: 'up',
          description: 'Average content quality score',
        },
        {
          label: 'Analysis Depth',
          value: contentProcessor.getAnalysisDepth(),
          trend: 'up',
          description: 'Current depth of analysis',
        },
        {
          label: 'Pattern Matches',
          value: contentProcessor.getPatternMatchCount(),
          trend: 'neutral',
          description: 'Number of patterns identified',
        },
        {
          label: 'Improvement Rate',
          value: contentProcessor.getImprovementRate() * 100,
          unit: '%',
          trend: 'up',
          description: 'Rate of content improvement',
        },
      ],
      chart: {
        data: contentProcessor.getAnalysisHistory(),
        type: 'area',
        groupBy: 'day',
      },
    },
    {
      title: 'User Feedback',
      metrics: [
        {
          label: 'Satisfaction',
          value: feedbackCollector.getSatisfactionScore(),
          unit: '%',
          trend: 'up',
          description: 'User satisfaction rating',
        },
        {
          label: 'Response Rate',
          value: feedbackCollector.getResponseRate() * 100,
          unit: '%',
          trend: 'neutral',
          description: 'Feedback response rate',
        },
        {
          label: 'Average Rating',
          value: feedbackCollector.getAverageRating(),
          trend: 'up',
          description: 'Average user rating',
        },
        {
          label: 'Suggestions',
          value: feedbackCollector.getSuggestionCount(),
          trend: 'up',
          description: 'Number of user suggestions',
        },
      ],
      chart: {
        data: feedbackCollector.getFeedbackHistory(),
        type: 'bar',
        groupBy: 'week',
      },
    },
  ];

  return (
    <div className="space-y-8">
      {sections.map(section => (
        <div
          key={section.title}
          className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200"
          onClick={() => handleSectionClick(section)}
        >
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-6">{section.title}</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {section.metrics.map(metric => (
                <div
                  key={metric.label}
                  className={`p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors ${
                    selectedMetrics.includes(metric.label) ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={e => {
                    e.stopPropagation();
                    handleMetricToggle(metric.label);
                  }}
                >
                  <div className="text-sm text-gray-600 mb-1">{metric.label}</div>
                  <div className="text-2xl font-semibold text-gray-900">
                    {typeof metric.value === 'number'
                      ? metric.unit
                        ? `${metric.value.toFixed(1)}${metric.unit}`
                        : metric.value.toLocaleString()
                      : metric.value}
                    {metric.trend && (
                      <span
                        className={`ml-2 text-sm ${
                          metric.trend === 'up'
                            ? 'text-green-500'
                            : metric.trend === 'down'
                            ? 'text-red-500'
                            : 'text-gray-500'
                        }`}
                      >
                        {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'}
                      </span>
                    )}
                  </div>
                  {metric.description && (
                    <div className="text-xs text-gray-500 mt-1">{metric.description}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
