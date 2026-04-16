import { useMuseAI } from '@/components/muse/hooks/useMuseAI';
import { StyleAnalysisView } from '@/components/muse/StyleAnalysisView';
import { SuggestionsPanel } from '@/components/muse/SuggestionsPanel';
import { WritingContext } from '@/components/muse/types/muse';
import React, { useCallback, useState } from 'react';

interface MuseAssistantProps {
  content: string;
  selection?: {
    start: number;
    end: number;
  };
  cursorPosition: number;
  onSuggestionApply: (suggestion: string) => void;
}

export const MuseAssistant = ({
  content,
  selection,
  cursorPosition,
  onSuggestionApply,
}: MuseAssistantProps): React.ReactElement => {
  const [activeTab, setActiveTab] = useState<'suggestions' | 'style'>('suggestions');

  const context: WritingContext = {
    content,
    selection,
    cursor: cursorPosition,
    previousContext: content.slice(Math.max(0, cursorPosition - 500), cursorPosition),
    nextContext: content.slice(cursorPosition, Math.min(content.length, cursorPosition + 500)),
  };

  const { suggestions, styleAnalysis, isLoading, error } = useMuseAI(context);

  const handleSuggestionApply = useCallback(
    (content: string) => {
      onSuggestionApply(content);
    },
    [onSuggestionApply]
  );

  if (error) {
    return (
      <div className="muse-assistant muse-error">
        <p>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="muse-assistant" data-testid="muse-assistant">
      <div className="muse-tabs" data-testid="muse-assistant-tabs">
        <button
          className={`muse-tab ${activeTab === 'suggestions' ? 'active' : ''}`}
          onClick={() => setActiveTab('suggestions')}
          data-testid="muse-tab-suggestions"
        >
          Suggestions
        </button>
        <button
          className={`muse-tab ${activeTab === 'style' ? 'active' : ''}`}
          onClick={() => setActiveTab('style')}
          data-testid="muse-tab-style"
        >
          Style Analysis
        </button>
      </div>

      <div className="muse-content" data-testid="muse-content">
        {isLoading ? (
          <div className="muse-loading" data-testid="muse-loading">
            <span>Analyzing content...</span>
          </div>
        ) : activeTab === 'suggestions' ? (
          <SuggestionsPanel suggestions={suggestions} onApply={handleSuggestionApply} />
        ) : (
          <StyleAnalysisView analysis={styleAnalysis} />
        )}
      </div>
    </div>
  );
};
