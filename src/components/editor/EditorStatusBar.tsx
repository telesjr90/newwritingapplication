import { useEditor } from '@/providers/EditorProvider';
import { useProject } from '@/providers/ProjectProvider';
import { Clock, Save } from 'lucide-react';
import { useEffect, useState } from 'react';

interface WordCount {
  words: number;
  characters: number;
  lines: number;
}

export function EditorStatusBar() {
  const { model, isDirty, isAutoSaving, lastSavedContent } = useEditor();
  const { currentProject } = useProject();
  const [wordCount, setWordCount] = useState<WordCount>({ words: 0, characters: 0, lines: 0 });
  const [lastSaved, setLastSaved] = useState<string>('Never');

  // Update word count when content changes
  useEffect(() => {
    const updateWordCount = () => {
      if (!model) {
        setWordCount({ words: 0, characters: 0, lines: 0 });
        return;
      }

      const content = model.getValue();
      const lines = model.getLineCount();
      const characters = content.length;
      const words = content
        .trim()
        .split(/\s+/)
        .filter(word => word.length > 0).length;

      setWordCount({ words, characters, lines });
    };

    updateWordCount();

    if (model) {
      const disposable = model.onDidChangeContent(updateWordCount);
      return () => disposable.dispose();
    }
  }, [model]);

  // Update last saved time
  useEffect(() => {
    if (lastSavedContent) {
      setLastSaved(new Date().toLocaleTimeString());
    }
  }, [lastSavedContent]);

  return (
    <div className="flex items-center justify-between px-4 py-2 text-sm border-t bg-background">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Words:</span>
          <span className="font-medium">{wordCount.words}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Characters:</span>
          <span className="font-medium">{wordCount.characters}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">Lines:</span>
          <span className="font-medium">{wordCount.lines}</span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">Last saved:</span>
          <span className="font-medium">{lastSaved}</span>
        </div>
        <div className="flex items-center gap-2">
          <Save
            className={`w-4 h-4 ${
              isAutoSaving
                ? 'text-yellow-500 animate-pulse'
                : isDirty
                ? 'text-red-500'
                : 'text-green-500'
            }`}
          />
          <span
            className={`${
              isAutoSaving ? 'text-yellow-500' : isDirty ? 'text-red-500' : 'text-green-500'
            }`}
          >
            {isAutoSaving ? 'Saving...' : isDirty ? 'Unsaved changes' : 'Saved'}
          </span>
        </div>
      </div>
    </div>
  );
}
