import React, { useMemo } from 'react';
import { useThemeAnalysis } from '@/features/analysis/components/hooks/useThemeAnalysis';
import { Theme, ThemeOccurrence } from '@/features/analysis/components/services/analysis/themeAnalysis';
import { Card } from '@/features/analysis/components/design-system/Card';
import { Skeleton } from '@/design-system/atoms/Skeleton/Skeleton';
import { ErrorBoundary } from '@/features/analysis/components/ErrorBoundary';

interface ThemeEvolutionProps {
  documentId: string;
  content: string;
  width?: number;
  height?: number;
}

interface ThemePoint {
  x: number; // Position in text (0-1)
  y: number; // Theme strength at this point (0-1)
  occurrence: ThemeOccurrence;
}

interface ProcessedTheme extends Theme {
  points: ThemePoint[];
  color: string;
}

const THEME_COLORS = [
  '#2196F3', // Blue
  '#4CAF50', // Green
  '#F44336', // Red
  '#9C27B0', // Purple
  '#FF9800', // Orange
  '#00BCD4', // Cyan
  '#E91E63', // Pink
  '#FFEB3B', // Yellow
];

const ThemeChart: React.FC<{
  themes: ProcessedTheme[];
  width: number;
  height: number;
  selectedTheme: string | null;
  onThemeSelect: (themeId: string | null) => void;
}> = React.memo(({ themes, width, height, selectedTheme, onThemeSelect }) => {
  const padding = { top: 20, right: 100, bottom: 30, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Create SVG path for each theme
  const paths = themes.map(theme => {
    if (theme.points.length === 0) {return '';}

    const points = theme.points.map(point => ({
      x: padding.left + point.x * chartWidth,
      y: padding.top + (1 - point.y) * chartHeight
    }));

    // Create a smooth curve through the points
    const line = points.reduce((path, point, i) => {
      if (i === 0) {return `M ${point.x} ${point.y}`;}
      const prevPoint = points[i - 1];
      const controlX = (prevPoint.x + point.x) / 2;
      return `${path} C ${controlX} ${prevPoint.y}, ${controlX} ${point.y}, ${point.x} ${point.y}`;
    }, '');

    return line;
  });

  return (
    <div className="theme-chart relative">
      <svg
        width={width}
        height={height}
        className="theme-evolution-chart"
        role="img"
        aria-label="Theme evolution chart"
      >
        {/* Grid lines */}
        {Array.from({ length: 5 }).map((_, i) => {
          const y = padding.top + (chartHeight * i) / 4;
          return (
            <React.Fragment key={i}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#e5e7eb"
                strokeDasharray="4 4"
              />
              <text
                x={padding.left - 10}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                className="text-xs text-gray-500"
              >
                {100 - (i * 25)}%
              </text>
            </React.Fragment>
          );
        })}

        {/* Theme paths */}
        {themes.map((theme, i) => (
          <path
            key={theme.id}
            d={paths[i]}
            stroke={theme.color}
            strokeWidth={selectedTheme === theme.id ? 3 : 1.5}
            fill="none"
            opacity={selectedTheme === null || selectedTheme === theme.id ? 1 : 0.3}
          />
        ))}

        {/* Theme points */}
        {themes.map(theme =>
          theme.points.map((point, i) => (
            <circle
              key={`${theme.id}-${i}`}
              cx={padding.left + point.x * chartWidth}
              cy={padding.top + (1 - point.y) * chartHeight}
              r={selectedTheme === theme.id ? 4 : 3}
              fill={theme.color}
              opacity={selectedTheme === null || selectedTheme === theme.id ? 1 : 0.3}
            >
              <title>{point.occurrence.context}</title>
            </circle>
          ))
        )}

        {/* X-axis */}
        <line
          x1={padding.left}
          y1={height - padding.bottom}
          x2={width - padding.right}
          y2={height - padding.bottom}
          stroke="#9CA3AF"
        />
        <text
          x={width - padding.right + 10}
          y={height - padding.bottom}
          dominantBaseline="middle"
          className="text-xs text-gray-500"
        >
          Text Progress
        </text>

        {/* Theme legend */}
        <g transform={`translate(${width - padding.right + 20}, ${padding.top})`}>
          {themes.map((theme, i) => (
            <g
              key={theme.id}
              transform={`translate(0, ${i * 25})`}
              className="cursor-pointer"
              onClick={() => onThemeSelect(selectedTheme === theme.id ? null : theme.id)}
            >
              <line
                x1={0}
                y1={0}
                x2={20}
                y2={0}
                stroke={theme.color}
                strokeWidth={selectedTheme === theme.id ? 3 : 1.5}
                opacity={selectedTheme === null || selectedTheme === theme.id ? 1 : 0.3}
              />
              <text
                x={25}
                y={0}
                dominantBaseline="middle"
                className={`text-sm ${selectedTheme === theme.id ? 'font-semibold' : ''}`}
                opacity={selectedTheme === null || selectedTheme === theme.id ? 1 : 0.3}
              >
                {theme.name}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
});

ThemeChart.displayName = 'ThemeChart';

export const ThemeEvolution: React.FC<ThemeEvolutionProps> = ({
  documentId,
  content,
  width = 800,
  height = 400
}) => {
  const {
    themes,
    isLoading,
    error,
    getRelatedThemes
  } = useThemeAnalysis({ documentId, content });

  const [selectedTheme, setSelectedTheme] = React.useState<string | null>(null);

  // Process themes for visualization
  const processedThemes = useMemo(() => {
    return themes
      .filter(theme => theme.occurrences.length > 0)
      .map((theme, index) => {
        // Sort occurrences by line number
        const sortedOccurrences = [...theme.occurrences].sort((a, b) => a.lineNumber - b.lineNumber);

        // Calculate total lines in document
        const totalLines = content.split('\n').length;

        // Create points for the theme's evolution
        const points: ThemePoint[] = sortedOccurrences.map(occurrence => ({
          x: occurrence.lineNumber / totalLines,
          y: occurrence.confidence * theme.strength,
          occurrence
        }));

        return {
          ...theme,
          points,
          color: THEME_COLORS[index % THEME_COLORS.length]
        };
      })
      .sort((a, b) => b.strength - a.strength); // Sort by overall strength
  }, [themes, content]);

  // Get related themes for the selected theme
  const relatedThemes = useMemo(() => {
    if (!selectedTheme) {return [];}
    return getRelatedThemes(selectedTheme);
  }, [selectedTheme, getRelatedThemes]);

  if (isLoading) {
    return (
      <Card className="p-4">
        <Skeleton className="h-[400px] w-full" />
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-4">
        <div className="text-red-500" role="alert">
          Failed to load theme evolution: {error.message}
        </div>
      </Card>
    );
  }

  if (processedThemes.length === 0) {
    return (
      <Card className="p-4">
        <div className="text-gray-500 text-center">
          <p>No themes detected yet.</p>
          <p className="text-sm mt-2">Add more content to see how themes develop throughout your text.</p>
        </div>
      </Card>
    );
  }

  return (
    <ErrorBoundary fallback={<div className="text-red-500">Failed to render theme evolution</div>}>
      <Card className="p-4">
        <div className="space-y-4">
          <ThemeChart
            themes={processedThemes}
            width={width}
            height={height}
            selectedTheme={selectedTheme}
            onThemeSelect={setSelectedTheme}
          />

          {selectedTheme && (
            <div className="theme-details mt-4">
              <h3 className="text-lg font-semibold mb-2">
                {processedThemes.find(t => t.id === selectedTheme)?.name}
              </h3>
              <p className="text-gray-600 text-sm mb-2">
                {processedThemes.find(t => t.id === selectedTheme)?.description}
              </p>

              {relatedThemes.length > 0 && (
                <div className="related-themes">
                  <h4 className="text-sm font-medium text-gray-700 mb-1">Related Themes:</h4>
                  <div className="flex flex-wrap gap-2">
                    {relatedThemes.map(theme => (
                      <button
                        key={theme.id}
                        onClick={() => setSelectedTheme(theme.id)}
                        className="px-2 py-1 text-sm bg-gray-100 rounded hover:bg-gray-200 transition-colors"
                      >
                        {theme.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="text-xs text-gray-500">
            <p>
              Line thickness indicates theme strength. Click on a theme in the legend to focus on it.
              Hover over points to see the relevant text.
            </p>
          </div>
        </div>
      </Card>
    </ErrorBoundary>
  );
};

ThemeEvolution.displayName = 'ThemeEvolution';

