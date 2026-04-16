import React, { useCallback, useEffect, useState } from 'react';
import { WritingContextType, WritingSuggestion, WritingSuggestionType } from '@/components/panels/types/muse';
import { NarrativeAnalysis } from '@/components/panels/types/narrative';
import { SuggestionEngine } from '@/components/panels/utils/suggestionEngine';
import styles from 'SuggestionsPanel.module.scss';

interface SuggestionsPanelProps {
  isLoading?: boolean;
  error?: string;
  content?: string;
  onApplySuggestion?: (suggestion: WritingSuggestion) => void;
  onDismissSuggestion?: (suggestion: WritingSuggestion) => void;
  analysis?: NarrativeAnalysis;
}

const suggestionEngine = new SuggestionEngine();

export const SuggestionsPanel: React.FC<SuggestionsPanelProps> = ({
  isLoading = false,
  error,
  content = '',
  onApplySuggestion,
  onDismissSuggestion,
  analysis
}) => {
  const [suggestions, setSuggestions] = useState<WritingSuggestion[]>([]);
  const [localLoading, setLocalLoading] = useState(isLoading);
  const [localError, setLocalError] = useState(error);

  const loadSuggestions = useCallback(async () => {
    if (!content) {return;}

    try {
      setLocalLoading(true);
      const story = {
        getCharacters: () => analysis?.characters || [],
        content,
        analysis
      };

      const context = {
        characterArcs: new Map(
          analysis?.characters?.map(char => [
            char.id,
            analysis.characterArcs?.[char.id]
          ]) || []
        ),
        content,
        selection: null
      };

      const newSuggestions = await suggestionEngine.generateCharacterSuggestions(story, context);
      setSuggestions(newSuggestions);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Failed to load suggestions');
      setSuggestions([]);
    } finally {
      setLocalLoading(false);
    }
  }, [content, analysis]);

  useEffect(() => {
    loadSuggestions();
  }, [loadSuggestions]);

  const handleApply = async (suggestion: WritingSuggestion) => {
    try {
      if (onApplySuggestion) {
        await onApplySuggestion(suggestion);
      }
      // Remove the suggestion from the list after applying
      setSuggestions(prev => prev.filter(s => s !== suggestion));
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Failed to apply suggestion');
    }
  };

  const handleDismiss = (suggestion: WritingSuggestion) => {
    try {
      if (onDismissSuggestion) {
        onDismissSuggestion(suggestion);
      }
      // Remove the suggestion from the list after dismissing
      setSuggestions(prev => prev.filter(s => s !== suggestion));
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Failed to dismiss suggestion');
    }
  };

  const getContextIcon = (context: WritingContextType) => {
    switch (context) {
      case 'character_development':
        return 'icon-user';
      case 'scene_dynamics':
        return 'icon-film';
      case 'description':
        return 'icon-edit';
      case 'dialogue':
        return 'icon-message-circle';
      case 'pacing':
        return 'icon-clock';
      default:
        return 'icon-lightbulb';
    }
  };

  const getSuggestionTypeLabel = (type: WritingSuggestionType) => {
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

  if (localError || error) {
    return (
      <div className={styles.errorState}>
        <i className="icon-alert-circle" aria-hidden="true" />
        <p>{localError || error}</p>
      </div>
    );
  }

  if (localLoading || isLoading) {
    return (
      <div className={styles.loadingState}>
        <div className={styles.loadingSpinner} />
        <p>Analyzing your writing...</p>
      </div>
    );
  }

  return (
    <div className={styles.suggestionsPanel}>
      {suggestions.map((suggestion, index) => (
        <div key={index} className={styles.suggestionCard}>
          <div className={styles.cardHeader}>
            <div className={styles.contextInfo}>
              <i
                className={`${styles.contextIcon} ${getContextIcon(suggestion.context)}`}
                aria-hidden="true"
              />
              <span className={styles.suggestionType}>
                {getSuggestionTypeLabel(suggestion.type)}
              </span>
            </div>
            <div className={styles.confidence}>
              {Math.round(suggestion.confidence * 100)}%
            </div>
          </div>

          <div className={styles.cardContent}>
            <p>{suggestion.content}</p>
          </div>

          <div className={styles.cardActions}>
            <button
              className={styles.applyButton}
              onClick={() => handleApply(suggestion)}
            >
              <i className="icon-check" aria-hidden="true" />
              Apply
            </button>
            <button
              className={styles.dismissButton}
              onClick={() => handleDismiss(suggestion)}
            >
              <i className="icon-x" aria-hidden="true" />
              Dismiss
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
