import { useAnalysisStore } from '@/store/analysisStore';
import type { EditorStatusBarProps } from '@/types/editor';
import { memo } from 'react';

interface EditorStatusBarProps {
  wordCount: number;
  readingTime: number;
  isAnalyzing?: boolean;
  className?: string;
}

export const EditorStatusBar = memo<EditorStatusBarProps>(
  ({ wordCount, readingTime, isAnalyzing, className }) => {
    const { analysisStatus } = useAnalysisStore();

    return (
      <div className="flex items-center justify-between px-4 py-2 bg-surface border-t">
        <div className="flex items-center space-x-4">
          <div className="text-sm">Words: {wordCount}</div>
          <div className="text-sm">Reading Time: {readingTime} min</div>
        </div>
        <div className="flex items-center space-x-2">
          {isAnalyzing && (
            <span className="text-sm text-blue-500">{analysisStatus}</span>
          )}
        </div>
      </div>
    );
  }
);

EditorStatusBar.displayName = 'EditorStatusBar';
