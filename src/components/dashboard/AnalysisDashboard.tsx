import React, { useState } from 'react';
import { ProgressVisualization, ProgressData } from '@/components/dashboard/visualization/ProgressVisualization';
import { useTaskManager } from '@/components/dashboard/middleware/analysis/TaskManager';
import { useContentProcessor } from '@/components/dashboard/middleware/analysis/ContentProcessor';
import { useFeedbackCollector } from '@/components/dashboard/middleware/feedback/FeedbackCollector';

interface DashboardMetric {
  label: string;
  value: number | string;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
  description?: string;
}

interface DashboardSection {
  title: string;
  metrics: DashboardMetric[];
  chart?: {
    data: ProgressData[];
    type: 'line' | 'bar' | 'pie' | 'area';
    groupBy?: 'day' | 'week' | 'month';
  };
}

export const AnalysisDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  
  const taskManager = useTaskManager();
  const contentProcessor = useContentProcessor();
  const feedbackCollector = useFeedbackCollector();

  // Calculate task-related metrics
  const taskStats = taskManager.getTaskStats();
  const taskMetrics: DashboardMetric[] = [
    {
      label: 'Total Tasks',
      value: taskStats.total,
      description: 'Total number of tasks in the system',
    },
    {
      label: 'Completion Rate',
      value: `${Math.round((taskStats.byStatus.completed / taskStats.total) * 100)}%`,
      trend: 'up',
      description: 'Percentage of tasks completed',
    },
    {
      label: 'Average Progress',
      value: `${Math.round(taskStats.averageProgress)}%`,
      description: 'Average progress across all tasks',
    },
    {
      label: 'Overdue Tasks',
      value: taskStats.overdueTasks,
      trend: 'down',
      description: 'Number of tasks past their due date',
    },
  ];

  // Calculate content-related metrics
  const allContent = contentProcessor.getAllProcessedContent();
  const contentMetrics: DashboardMetric[] = [
    {
      label: 'Processed Content',
      value: allContent.length,
      description: 'Total pieces of content processed',
    },
    {
      label: 'Average Quality',
      value: `${Math.round(
        allContent.reduce((sum, content) => sum + (content.analysis.quality || 0), 0) / allContent.length
      )}%`,
      description: 'Average quality score of processed content',
    },
    {
      label: 'Content Categories',
      value: new Set(allContent.map(content => content.metadata.type)).size,
      description: 'Number of unique content categories',
    },
  ];

  // Calculate feedback-related metrics
  const feedbackStats = feedbackCollector.getFeedbackStats();
  const feedbackMetrics: DashboardMetric[] = [
    {
      label: 'Total Feedback',
      value: feedbackStats.total,
      description: 'Total pieces of feedback received',
    },
    {
      label: 'Positive Sentiment',
      value: `${Math.round(
        (Object.entries(feedbackStats.byStatus).reduce(
          (sum, [status, count]) => sum + (status === 'accepted' ? count : 0),
          0
        ) /
          feedbackStats.total) *
          100
      )}%`,
      trend: 'up',
      description: 'Percentage of positive feedback',
    },
    {
      label: 'Response Rate',
      value: `${Math.round(
        (Object.entries(feedbackStats.byStatus).reduce(
          (sum, [status, count]) => sum + (status !== 'new' ? count : 0),
          0
        ) /
          feedbackStats.total) *
          100
      )}%`,
      description: 'Percentage of feedback items addressed',
    },
  ];

  const sections: DashboardSection[] = [
    {
      title: 'Task Analysis',
      metrics: taskMetrics,
      chart: {
        data: taskManager.getAllTasks().map(task => ({
          timestamp: task.metadata.createdAt,
          value: task.progress,
          category: task.category,
          label: task.title,
        })),
        type: 'line',
        groupBy: 'day',
      },
    },
    {
      title: 'Content Analysis',
      metrics: contentMetrics,
      chart: {
        data: allContent.map(content => ({
          timestamp: content.metadata.createdAt,
          value: content.analysis.quality || 0,
          category: content.metadata.type,
          label: content.metadata.type,
        })),
        type: 'bar',
        groupBy: 'week',
      },
    },
    {
      title: 'Feedback Analysis',
      metrics: feedbackMetrics,
      chart: {
        data: feedbackCollector.getAllFeedback().map(feedback => ({
          timestamp: feedback.createdAt,
          value: feedback.votes,
          category: feedback.category,
          label: feedback.title,
        })),
        type: 'area',
        groupBy: 'week',
      },
    },
  ];

  const handleTimeRangeChange = (range: typeof timeRange) => {
    setTimeRange(range);
  };

  const handleMetricToggle = (metric: string) => {
    setSelectedMetrics(prev =>
      prev.includes(metric)
        ? prev.filter(m => m !== metric)
        : [...prev, metric]
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Analysis Dashboard</h1>
          <div className="flex gap-4">
            <select
              className="rounded-md border-gray-300 shadow-sm"
              value={timeRange}
              onChange={(e) => handleTimeRangeChange(e.target.value as typeof timeRange)}
            >
              <option value="day">Last 24 Hours</option>
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
              <option value="year">Last Year</option>
            </select>
          </div>
        </div>

        {sections.map((section) => (
          <div key={section.title} className="mb-8 bg-white rounded-lg shadow">
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-6">{section.title}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {section.metrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => handleMetricToggle(metric.label)}
                  >
                    <div className="text-sm text-gray-600 mb-1">{metric.label}</div>
                    <div className="text-2xl font-semibold text-gray-900">
                      {metric.value}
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

              {section.chart && (
                <div className="h-96">
                  <ProgressVisualization
                    data={section.chart.data}
                    type={section.chart.type}
                    groupBy={section.chart.groupBy}
                    showGrid
                    showTooltip
                    showLegend
                    animate
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}; 
