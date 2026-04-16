import React from 'react';
import { createLogger } from '../../utils/logger';
import { Editor } from './Editor';
import { EditorStatusBar } from './EditorStatusBar';
import { EditorToolbar } from './EditorToolbar';

const logger = createLogger('editor');

interface StoryEditorProps {
  content: string;
  onChange: (content: string) => void;
  onSave?: () => void;
  readOnly?: boolean;
  wordCount?: number;
  readingTime?: string;
  onAnalyze?: () => void;
  isAnalyzing?: boolean;
  initialContent?: string;
  disabled?: boolean;
  analysisProgress?: number;
}

export const StoryEditor: React.FC<StoryEditorProps> = ({
  content,
  onChange,
  onSave,
  readOnly = false,
  wordCount = 0,
  readingTime = '0 min',
  onAnalyze,
  isAnalyzing = false,
  initialContent,
  disabled = false,
  analysisProgress = 0,
}) => {
  return (
    <div className="flex flex-col h-full">
      <EditorToolbar
        wordCount={wordCount}
        readingTime={readingTime}
        onAnalyze={onAnalyze}
        isAnalyzing={isAnalyzing}
      />
      <div className="flex-1 overflow-hidden">
        <Editor
          content={content}
          onChange={onChange}
          onAnalyze={onAnalyze}
          wordCount={wordCount}
          readingTime={readingTime}
          isAnalyzing={isAnalyzing}
        />
      </div>
      <EditorStatusBar wordCount={wordCount} readingTime={readingTime} />
    </div>
  );
};
