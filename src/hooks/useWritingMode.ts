import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';

interface WritingLevel {
  writingLevel: 'Beginner' | 'Intermediate' | 'Professional';
  criteria: {
    wordVariety: number;
    sentenceComplexity: number;
    grammarAccuracy: number;
    styleConsistency: number;
  };
  progress: number;
}

interface WritingMetrics extends WritingLevel {
  readabilityScore: number;
  sentenceComplexity: number[];
  hardToReadSentences: number;
  avgWordsPerSentence: number;
  suggestions: string[];
}

interface WritingModeState {
  mode: 'write' | 'edit';
  content: string;
  metrics: WritingMetrics;
}

export const useWritingMode = (initialContent: string): WritingModeState => {
  const dispatch = useDispatch();
  const mode = useSelector((state: any) => state.writing.mode);
  const content = useSelector((state: any) => state.writing.content);
  const metrics = useSelector((state: any) => state.writing.metrics);

  useEffect(() => {
    if (initialContent && !content) {
      dispatch({ type: 'UPDATE_CONTENT', payload: initialContent });
    }
  }, [initialContent, content, dispatch]);

  return {
    mode,
    content,
    metrics,
  };
}; 