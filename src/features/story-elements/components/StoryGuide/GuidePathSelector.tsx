import React, { useState } from 'react';

interface GuidePath {
  id: string;
  name: string;
  description: string;
  focus: 'character' | 'plot' | 'theme' | 'world';
  complexity: 'beginner' | 'intermediate' | 'advanced';
  dramaticaElements: string[];
  estimatedTime: string;
}

interface GuidePathSelectorProps {
  onPathSelect: (path: GuidePath) => void;
  selectedPathId?: string;
  className?: string;
  theme?: 'light' | 'dark';
}

const guidePaths: GuidePath[] = [
  {
    id: 'character-driven',
    name: 'Character-Driven Development',
    description:
      'Focus on character arcs, relationships, and personal growth using Dramatica character theory.',
    focus: 'character',
    complexity: 'intermediate',
    dramaticaElements: ['Main Character', 'Impact Character', 'Relationship Throughline'],
    estimatedTime: '2-3 hours',
  },
  {
    id: 'plot-first',
    name: 'Plot-First Approach',
    description:
      'Build your story through plot points, story events, and throughlines using Dramatica plot progression.',
    focus: 'plot',
    complexity: 'beginner',
    dramaticaElements: ['Overall Story Throughline', 'Story Goal', 'Story Outcome'],
    estimatedTime: '1-2 hours',
  },
  {
    id: 'thematic-exploration',
    name: 'Thematic Exploration',
    description:
      'Develop your story through themes, conflicts, and moral arguments using Dramatica thematic structure.',
    focus: 'theme',
    complexity: 'advanced',
    dramaticaElements: ['Theme', 'Issue', 'Problem', 'Solution'],
    estimatedTime: '3-4 hours',
  },
  {
    id: 'world-building',
    name: 'World-Building Focus',
    description:
      'Create your story world and explore its impact on characters and plot using Dramatica story physics.',
    focus: 'world',
    complexity: 'intermediate',
    dramaticaElements: ['Universe', 'Physics', 'Psychology', 'Mind'],
    estimatedTime: '2-3 hours',
  },
];

export const GuidePathSelector: React.FC<GuidePathSelectorProps> = ({
  onPathSelect,
  selectedPathId,
  className = '',
  theme = 'light',
}) => {
  const [hoveredPath, setHoveredPath] = useState<string>();

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
          Choose Your Story Development Path
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Select a guided approach that best fits your story's needs
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {guidePaths.map(path => (
          <div
            key={path.id}
            className={`p-6 rounded-lg border-2 transition-all cursor-pointer ${
              selectedPathId === path.id
                ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                : hoveredPath === path.id
                ? 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
            onClick={() => onPathSelect(path)}
            onMouseEnter={() => setHoveredPath(path.id)}
            onMouseLeave={() => setHoveredPath(undefined)}
          >
            {/* Path Header */}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                  {path.name}
                </h3>
                <span
                  className={`inline-block px-2 py-1 text-xs rounded-full mt-2 ${getComplexityStyle(
                    path.complexity,
                    theme
                  )}`}
                >
                  {path.complexity.charAt(0).toUpperCase() + path.complexity.slice(1)}
                </span>
              </div>
              <span className={`text-2xl ${getFocusIcon(path.focus, theme)}`}>
                {getFocusEmoji(path.focus)}
              </span>
            </div>

            {/* Path Description */}
            <p className="text-gray-600 dark:text-gray-400 mb-4">{path.description}</p>

            {/* Path Details */}
            <div className="space-y-3">
              <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                <span className="mr-2">⏱️</span>
                Estimated Time: {path.estimatedTime}
              </div>
              <div className="flex flex-wrap gap-2">
                {path.dramaticaElements.map((element, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 text-xs rounded-full bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200"
                  >
                    {element}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Path Comparison */}
      <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">
          Path Comparison
        </h3>
        <div className="grid grid-cols-4 gap-4">
          {Object.entries(groupPathsByMetric(guidePaths)).map(([metric, paths]) => (
            <div key={metric} className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                {metric}
              </h4>
              <div className="space-y-1">
                {paths.map(path => (
                  <div
                    key={path.id}
                    className={`px-2 py-1 rounded text-xs ${
                      selectedPathId === path.id
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {path.name}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Utility functions
function getComplexityStyle(complexity: GuidePath['complexity'], theme: 'light' | 'dark'): string {
  const isDark = theme === 'dark';
  switch (complexity) {
    case 'beginner':
      return isDark ? 'bg-green-900 text-green-200' : 'bg-green-100 text-green-800';
    case 'intermediate':
      return isDark ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800';
    case 'advanced':
      return isDark ? 'bg-purple-900 text-purple-200' : 'bg-purple-100 text-purple-800';
  }
}

function getFocusIcon(focus: GuidePath['focus'], theme: 'light' | 'dark'): string {
  const isDark = theme === 'dark';
  switch (focus) {
    case 'character':
      return isDark ? 'text-yellow-400' : 'text-yellow-600';
    case 'plot':
      return isDark ? 'text-blue-400' : 'text-blue-600';
    case 'theme':
      return isDark ? 'text-purple-400' : 'text-purple-600';
    case 'world':
      return isDark ? 'text-green-400' : 'text-green-600';
  }
}

function getFocusEmoji(focus: GuidePath['focus']): string {
  switch (focus) {
    case 'character':
      return '👤';
    case 'plot':
      return '📚';
    case 'theme':
      return '🎭';
    case 'world':
      return '🌍';
  }
}

function groupPathsByMetric(paths: GuidePath[]): Record<string, GuidePath[]> {
  return {
    focus: paths.sort((a, b) => a.focus.localeCompare(b.focus)),
    complexity: paths.sort((a, b) => {
      const order = { beginner: 0, intermediate: 1, advanced: 2 };
      return order[a.complexity] - order[b.complexity];
    }),
    time: paths.sort((a, b) => {
      const getHours = (time: string) => parseInt(time.split('-')[1].split(' ')[0]);
      return getHours(a.estimatedTime) - getHours(b.estimatedTime);
    }),
    elements: paths.sort((a, b) => b.dramaticaElements.length - a.dramaticaElements.length),
  };
}
