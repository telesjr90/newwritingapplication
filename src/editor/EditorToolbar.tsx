import React from 'react';
import { useEditor } from '../../contexts/EditorContext';

interface EditorToolbarProps {
  wordCount: number;
  readingTime: number;
  onAnalyze?: () => void;
  isAnalyzing?: boolean;
  className?: string;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  wordCount,
  readingTime,
  onAnalyze,
  isAnalyzing = false,
  className,
}) => {
  const { config, updateConfig, state, undo, redo } = useEditor();

  return (
    <div className="editor-toolbar">
      <div className="flex items-center space-x-2">
        <button
          onClick={undo}
          disabled={!state.history.canUndo}
          className="toolbar-btn"
          aria-label="Bold"
        >
          B
        </button>
        <button
          onClick={redo}
          disabled={!state.history.canRedo}
          className="toolbar-btn"
          aria-label="Italic"
        >
          I
        </button>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-1">
          <span>{wordCount} words</span>
        </div>
        <div className="flex items-center space-x-1">
          <span>{readingTime} read</span>
        </div>
      </div>

      <div className="flex items-center">
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="analyze-btn"
        >
          {isAnalyzing ? 'Analyzing...' : 'Analyze'}
        </button>
      </div>
    </div>
  );
};
