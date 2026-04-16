import React from 'react';
import { WritingSuggestion } from '@/components/muse/types/muse';

interface SuggestionsPanelProps {
  suggestions: WritingSuggestion[];
  onApply: (content: string) => void;
}

export const SuggestionsPanel = ({
  suggestions,
  onApply
}: SuggestionsPanelProps): React.ReactElement => {
  if (!suggestions.length) {
    return (
      <div className="suggestions-empty">
        <p>No suggestions available</p>
      </div>
    );
  }

  const getContextIcon = (context: WritingSuggestion['context']) => {
    switch (context) {
      case 'character_development':
        return '👤';
      case 'scene_dynamics':
        return '🎬';
      case 'description':
        return '📝';
      case 'dialogue':
        return '💬';
      case 'pacing':
        return '⏱️';
      default:
        return '💡';
    }
  };

  const getSuggestionTypeLabel = (type: WritingSuggestion['type']) => {
    switch (type) {
      case 'completion':
        return 'Complete';
      case 'revision':
        return 'Revise';
      case 'enhancement':
        return 'Enhance';
      default:
        return 'Suggest';
    }
  };

  return (
    <div className="suggestions-panel">
      {suggestions.map((suggestion: WritingSuggestion, index: number) => (
        <div key={index} className="suggestion-card">
          <div className="suggestion-header">
            <span className="context-icon">
              {getContextIcon(suggestion.context)}
            </span>
            <span className="suggestion-type">
              {getSuggestionTypeLabel(suggestion.type)}
            </span>
            <span className="confidence-score">
              {Math.round(suggestion.confidence * 100)}%
            </span>
          </div>
          <div className="suggestion-content">
            <p>{suggestion.content}</p>
          </div>
          <div className="suggestion-actions">
            <button
              className="apply-button"
              onClick={() => onApply(suggestion.content)}
            >
              Apply Suggestion
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}; 
