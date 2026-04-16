import { createSelector } from '@reduxjs/toolkit';
import debounce from 'lodash/debounce';
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/components/writing/store';
import {
    setContent,
    setMetrics,
    setSuggestions
} from '@/components/writing/store/writing/slice';
import { Suggestion } from '@/components/writing/types/writing';
import { getAllRules } from '@/components/writing/utils/highlightRules';
import { analyzeText, calculateReadabilityMetrics } from '@/components/writing/utils/textAnalysis';
import { Editor } from '@/components/writing/editor/Editor';
import { ReadabilityMetricsPanel } from '@/components/writing/ReadabilityMetricsPanel';
import { SuggestionPanel } from '@/components/writing/SuggestionPanel';
import { WritingLevelIndicator } from '@/components/writing/WritingLevelIndicator';
import styles from 'WritingModeContainer.module.scss';

type Mode = 'write' | 'edit' | 'notes';

// Memoized selectors
const selectWritingState = (state: RootState) => state.writing;

const selectContent = createSelector(
  [selectWritingState],
  (writingState) => writingState?.content ?? ''
);

const selectMetrics = createSelector(
  [selectWritingState],
  (writingState) => ({
    ...writingState?.metrics,
    readabilityScore: writingState?.metrics?.readabilityScore ?? 0,
    wordCount: writingState?.metrics?.wordCount ?? 0,
    sentenceCount: writingState?.metrics?.sentenceCount ?? 0,
    averageWordsPerSentence: writingState?.metrics?.averageWordsPerSentence ?? 0,
    criteria: {
      sentenceComplexity: writingState?.metrics?.criteria?.sentenceComplexity ?? 0,
      wordVariety: writingState?.metrics?.criteria?.wordVariety ?? 0,
      styleConsistency: writingState?.metrics?.criteria?.styleConsistency ?? 0,
      grammarAccuracy: writingState?.metrics?.criteria?.grammarAccuracy ?? 100,
    }
  })
);

const selectSuggestions = createSelector(
  [selectWritingState],
  (writingState) => writingState?.suggestions?.map(suggestion => ({
    ...suggestion,
    type: suggestion.type || 'general',
    message: suggestion.message || '',
    replacement: suggestion.replacement || ''
  })) ?? []
);

export const WritingModeContainer = (): JSX.Element => {
  const dispatch = useDispatch();
  const content = useSelector(selectContent);
  const metrics = useSelector(selectMetrics);
  const suggestions = useSelector(selectSuggestions);
  const [mode, setMode] = useState<Mode>('write');
  const [error, setError] = useState<string>('');

  const analyzeContent = useCallback(
    debounce((text: string) => {
      const rules = getAllRules();
      const { highlights: newHighlights, suggestions: newSuggestions } = analyzeText(text, rules);
      const newMetrics = calculateReadabilityMetrics(text);

      dispatch(setMetrics(newMetrics));
      dispatch(setSuggestions(newSuggestions));
    }, 500),
    [dispatch]
  );

  useEffect(() => {
    if (content !== undefined) {
      analyzeContent(content);
    }
  }, [content, analyzeContent]);

  const handleContentChange = useCallback((newContent: string) => {
    dispatch(setContent(newContent));
    setError('');
  }, [dispatch]);

  const handleSuggestionApply = useCallback((suggestion: Suggestion) => {
    if (!content) {return;}

    const before = content.slice(0, suggestion.start);
    const after = content.slice(suggestion.end);
    const newContent = before + (suggestion.replacement || '') + after;

    dispatch(setContent(newContent));
    dispatch(setSuggestions(suggestions.filter(s => s.id !== suggestion.id)));
  }, [content, dispatch, suggestions]);

  const handleSuggestionDismiss = useCallback((suggestion: Suggestion) => {
    dispatch(setSuggestions(suggestions.filter(s => s.id !== suggestion.id)));
  }, [dispatch, suggestions]);

  const handleFileUpload = useCallback(async (files: File[]) => {
    try {
      const file = files[0];
      const text = await file.text();
      dispatch(setContent(text));
      setError('');
    } catch (err) {
      setError('Failed to read file');
      throw err;
    }
  }, [dispatch]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.modeSelector}>
          <button
            className={`${styles.modeButton} ${mode === 'write' ? styles.active : ''}`}
            onClick={() => setMode('write')}
          >
            Write
          </button>
          <button
            className={`${styles.modeButton} ${mode === 'edit' ? styles.active : ''}`}
            onClick={() => setMode('edit')}
          >
            Edit
          </button>
          <button
            className={`${styles.modeButton} ${mode === 'notes' ? styles.active : ''}`}
            onClick={() => setMode('notes')}
          >
            Notes
          </button>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.editorSection}>
          <Editor
            value={content}
            onChange={handleContentChange}
            onFileUpload={handleFileUpload}
            allowedFileTypes={['.txt', '.md', '.doc', '.docx']}
            className={styles.editor}
          />
        </div>

        <div className={styles.sidebar}>
          <WritingLevelIndicator metrics={metrics} />
          <ReadabilityMetricsPanel metrics={metrics} />
          {mode === 'edit' && (
            <SuggestionPanel
              suggestions={suggestions}
              onApply={handleSuggestionApply}
              onDismiss={handleSuggestionDismiss}
            />
          )}
          {error && (
            <div className={styles.error}>
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
