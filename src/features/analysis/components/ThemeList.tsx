import React, { useMemo } from 'react';
import { ThemeListProps } from '@/features/analysis/components/types';

export const ThemeList: React.FC<ThemeListProps> = ({
  themes,
  onThemeClick,
  selectedThemeId,
}) => {
  // Sort themes by strength
  const sortedThemes = useMemo(
    () => [...themes].sort((a, b) => b.strength - a.strength),
    [themes]
  );

  return (
    <div className="space-y-4">
      {/* Theme Cards */}
      {sortedThemes.map(theme => (
        <div
          key={theme.id}
          className={`cursor-pointer rounded-lg border p-4 transition-all hover:border-blue-500 ${
            selectedThemeId === theme.id
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200'
          }`}
          onClick={() => onThemeClick(theme.id)}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">{theme.name}</h3>
            <span className="text-sm text-gray-500">
              {theme.occurrences.length} occurrences
            </span>
          </div>

          {/* Theme Strength Indicator */}
          <div className="mt-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Strength</span>
              <span className="font-medium text-blue-600">
                {(theme.strength * 100).toFixed(1)}%
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full bg-blue-500 transition-all"
                style={{ width: `${theme.strength * 100}%` }}
              />
            </div>
          </div>

          {/* Related Themes */}
          {theme.relatedThemes.length > 0 && (
            <div className="mt-3">
              <h4 className="mb-2 text-sm font-medium text-gray-700">
                Related Themes
              </h4>
              <div className="flex flex-wrap gap-2">
                {theme.relatedThemes.slice(0, 3).map((relatedTheme, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
                  >
                    {relatedTheme}
                  </span>
                ))}
                {theme.relatedThemes.length > 3 && (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
                    +{theme.relatedThemes.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Recent Occurrences */}
          {theme.occurrences.length > 0 && (
            <div className="mt-3">
              <h4 className="mb-2 text-sm font-medium text-gray-700">
                Recent Occurrence
              </h4>
              <div className="rounded-md bg-gray-50 p-2 text-sm text-gray-600">
                <div className="mb-1 text-xs text-gray-500">
                  Line {theme.occurrences[0].line}
                </div>
                <div className="line-clamp-2">
                  {theme.occurrences[0].context}
                </div>
              </div>
              {theme.occurrences.length > 1 && (
                <div className="mt-2 text-xs text-gray-500">
                  +{theme.occurrences.length - 1} more occurrences
                </div>
              )}
            </div>
          )}
        </div>
      ))}

      {/* Empty State */}
      {sortedThemes.length === 0 && (
        <div className="flex h-32 items-center justify-center rounded-lg border-2 border-dashed border-gray-200">
          <span className="text-gray-500">No themes detected yet</span>
        </div>
      )}
    </div>
  );
};
