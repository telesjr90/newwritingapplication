import React from 'react';
import { Suggestion } from '@/components/writing/types/writing';

interface SuggestionPanelProps {
  suggestions: Suggestion[];
  onApply: (suggestion: Suggestion) => void;
  onDismiss: (suggestion: Suggestion) => void;
}

export const SuggestionPanel: React.FC<SuggestionPanelProps> = ({
  suggestions,
  onApply,
  onDismiss,
}) => {
  const getSeverityColor = (severity: Suggestion['severity']): string => {
    switch (severity) {
      case 'error':
        return 'text-red-500';
      case 'warning':
        return 'text-yellow-500';
      case 'info':
        return 'text-blue-500';
      default:
        return 'text-gray-500';
    }
  };

  if (suggestions.length === 0) {
    return (
      <div className="suggestion-panel">
        <h3>Suggestions</h3>
        <p className="empty-message">No suggestions available</p>
      </div>
    );
  }

  return (
    <div className="suggestion-panel">
      <h3>Suggestions</h3>
      <div className="suggestions-list">
        {suggestions.map((suggestion) => (
          <div key={suggestion.id} className="suggestion-item">
            <div className="suggestion-header">
              <span className={`suggestion-type ${getSeverityColor(suggestion.severity)}`}>
                {suggestion.type}
              </span>
              <div className="suggestion-actions">
                <button
                  onClick={() => onApply(suggestion)}
                  className="apply-button"
                  title="Apply suggestion"
                >
                  Apply
                </button>
                <button
                  onClick={() => onDismiss(suggestion)}
                  className="dismiss-button"
                  title="Dismiss suggestion"
                >
                  Dismiss
                </button>
              </div>
            </div>
            <div className="suggestion-content">
              <p>{suggestion.content}</p>
              {suggestion.replacement && (
                <div className="suggestion-replacement">
                  <span>Suggested:</span>
                  <code>{suggestion.replacement}</code>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}; 
