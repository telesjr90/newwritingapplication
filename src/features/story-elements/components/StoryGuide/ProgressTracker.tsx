import React from 'react';

interface ProgressStep {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'in-progress' | 'pending';
  completionPercentage: number;
  dramaticaElements: string[];
  tasks: {
    id: string;
    text: string;
    completed: boolean;
  }[];
}

interface ProgressTrackerProps {
  steps: ProgressStep[];
  currentStepId: string;
  onStepSelect: (stepId: string) => void;
  className?: string;
  theme?: 'light' | 'dark';
}

export const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  steps,
  currentStepId,
  onStepSelect,
  className = '',
  theme = 'light',
}) => {
  const currentStepIndex = steps.findIndex(step => step.id === currentStepId);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Overall Progress */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            Story Development Progress
          </h3>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Step {currentStepIndex + 1} of {steps.length}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative pt-1">
          <div className="flex mb-2 items-center justify-between">
            <div>
              <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 dark:text-blue-400 bg-blue-200 dark:bg-blue-900">
                Overall Progress
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold inline-block text-blue-600 dark:text-blue-400">
                {calculateOverallProgress(steps)}%
              </span>
            </div>
          </div>
          <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-200 dark:bg-blue-900">
            <div
              style={{ width: `${calculateOverallProgress(steps)}%` }}
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Step Timeline */}
      <div className="relative">
        <div
          className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700"
          style={{ transform: 'translateX(-50%)' }}
        />
        <div className="space-y-8">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={`relative pl-12 ${
                currentStepId === step.id
                  ? 'opacity-100'
                  : index > currentStepIndex
                  ? 'opacity-50'
                  : 'opacity-75'
              }`}
            >
              {/* Step Indicator */}
              <div
                className={`absolute left-5 w-4 h-4 rounded-full border-2 ${getStepIndicatorStyle(
                  step.status,
                  theme
                )}`}
                style={{ transform: 'translate(-50%, 0)' }}
              />

              {/* Step Content */}
              <div
                className={`p-4 rounded-lg cursor-pointer transition-all ${
                  currentStepId === step.id
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500 dark:border-blue-400'
                    : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
                onClick={() => onStepSelect(step.id)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="text-lg font-medium text-gray-800 dark:text-gray-200">
                      {step.title}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{step.description}</p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${getStatusBadgeStyle(
                      step.status,
                      theme
                    )}`}
                  >
                    {step.status.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </span>
                </div>

                {/* Progress Details */}
                <div className="mt-4 space-y-4">
                  {/* Completion Percentage */}
                  <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                      <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                        Completion
                      </span>
                      <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                        {step.completionPercentage}%
                      </span>
                    </div>
                    <div className="overflow-hidden h-1.5 text-xs flex rounded bg-gray-200 dark:bg-gray-700">
                      <div
                        style={{ width: `${step.completionPercentage}%` }}
                        className={getProgressBarStyle(step.status, theme)}
                      />
                    </div>
                  </div>

                  {/* Dramatica Elements */}
                  {step.dramaticaElements.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {step.dramaticaElements.map((element, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 text-xs rounded-full bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200"
                        >
                          {element}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Tasks */}
                  {step.tasks.length > 0 && (
                    <div className="space-y-2">
                      {step.tasks.map(task => (
                        <div
                          key={task.id}
                          className="flex items-center text-sm text-gray-600 dark:text-gray-400"
                        >
                          <span
                            className={`mr-2 text-lg ${
                              task.completed
                                ? 'text-green-500 dark:text-green-400'
                                : 'text-gray-400 dark:text-gray-600'
                            }`}
                          >
                            {task.completed ? '✓' : '○'}
                          </span>
                          <span className={task.completed ? 'line-through opacity-75' : ''}>
                            {task.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Utility functions
function calculateOverallProgress(steps: ProgressStep[]): number {
  const totalProgress = steps.reduce((sum, step) => sum + step.completionPercentage, 0);
  return Math.round(totalProgress / steps.length);
}

function getStepIndicatorStyle(status: ProgressStep['status'], theme: 'light' | 'dark'): string {
  const isDark = theme === 'dark';
  switch (status) {
    case 'completed':
      return `${isDark ? 'border-green-400 bg-green-900' : 'border-green-500 bg-green-100'}`;
    case 'in-progress':
      return `${isDark ? 'border-blue-400 bg-blue-900' : 'border-blue-500 bg-blue-100'}`;
    case 'pending':
      return `${isDark ? 'border-gray-600 bg-gray-800' : 'border-gray-300 bg-gray-100'}`;
  }
}

function getStatusBadgeStyle(status: ProgressStep['status'], theme: 'light' | 'dark'): string {
  const isDark = theme === 'dark';
  switch (status) {
    case 'completed':
      return `${isDark ? 'bg-green-900 text-green-200' : 'bg-green-100 text-green-800'}`;
    case 'in-progress':
      return `${isDark ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'}`;
    case 'pending':
      return `${isDark ? 'bg-gray-800 text-gray-200' : 'bg-gray-100 text-gray-800'}`;
  }
}

function getProgressBarStyle(status: ProgressStep['status'], theme: 'light' | 'dark'): string {
  const isDark = theme === 'dark';
  switch (status) {
    case 'completed':
      return `${isDark ? 'bg-green-500' : 'bg-green-500'}`;
    case 'in-progress':
      return `${isDark ? 'bg-blue-500' : 'bg-blue-500'}`;
    case 'pending':
      return `${isDark ? 'bg-gray-600' : 'bg-gray-400'}`;
  }
}
