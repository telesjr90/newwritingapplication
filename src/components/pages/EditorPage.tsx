import { LoadingIndicator } from '@/design-system/atoms/LoadingIndicator';
import { AnalysisPanel } from '@/features/analysis/components/AnalysisPanel/AnalysisPanel';
import { useAnalysis } from '@/features/analysis/hooks/useAnalysis';
import { Editor } from '@/features/editor/components/Editor/Editor';
import { OutlinePanel } from '@/features/editor/components/OutlinePanel';
import { DocumentManager } from '@/features/editor/utils/DocumentManager';
import { useMonacoEditor } from '@/hooks/useMonacoEditor';
import { useTheme } from '@/hooks/useTheme';
import { MemoryManager } from '@/utils/performance/MemoryManager';
import React, { useEffect, useState } from 'react';
import styles from './EditorPage.module.scss';

interface EditorPageProps {
  value: string;
  onChange: (value: string) => void;
}

const EditorPage: React.FC<EditorPageProps> = ({ value, onChange }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const { theme } = useTheme();
  const { initializeMonaco } = useMonacoEditor();
  const { analysisResults, runAnalysis } = useAnalysis();

  const [documentManager] = useState(
    () =>
      new DocumentManager({
        segmentSize: 15000, // Increased to 15k words as per README
        loadThreshold: 5,
        memoryWarningThreshold: 100 * 1024 * 1024,
        checkInterval: 30000,
      })
  );

  const [memoryManager] = useState(
    () =>
      new MemoryManager({
        maxHeapSize: 512 * 1024 * 1024,
        gcThreshold: 0.8,
        enableAutoCleanup: true,
        cleanupInterval: 60000,
        cacheLimit: 1000,
      })
  );

  useEffect(() => {
    const initializeEditor = async () => {
      try {
        await initializeMonaco();
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing editor:', error);
        setIsLoading(false);
      }
    };

    initializeEditor();

    return () => {
      documentManager.cleanup?.();
      memoryManager.dispose();
    };
  }, [documentManager, memoryManager, initializeMonaco]);

  const handleEditorChange = (newValue: string) => {
    onChange(newValue);
    runAnalysis(newValue);
  };

  const toggleLeftPanel = () => setShowLeftPanel(prev => !prev);
  const toggleRightPanel = () => setShowRightPanel(prev => !prev);

  return (
    <div className={styles.editorPage} data-theme={theme}>
      <div className={styles.editorLayout}>
        {showLeftPanel && (
          <aside className={styles.leftPanel}>
            <OutlinePanel document={value} onClose={toggleLeftPanel} />
          </aside>
        )}

        <main className={styles.editorContainer}>
          <LoadingIndicator id="editor-loading" overlay={true} loading={isLoading}>
            <Editor
              value={value}
              onChange={handleEditorChange}
              documentManager={documentManager}
              memoryManager={memoryManager}
              isLoading={isLoading}
              options={{
                theme: theme === 'dark' ? 'vs-dark' : 'vs',
                wordWrap: 'on',
                lineNumbers: 'on',
                minimap: { enabled: true },
                automaticLayout: true,
                fontSize: 16,
              }}
            />
          </LoadingIndicator>
        </main>

        {showRightPanel && (
          <aside className={styles.rightPanel}>
            <AnalysisPanel results={analysisResults} onClose={toggleRightPanel} />
          </aside>
        )}
      </div>

      <div className={styles.panelControls}>
        <button
          onClick={toggleLeftPanel}
          className={styles.toggleButton}
          aria-label="Toggle outline panel"
        >
          {showLeftPanel ? '◄' : '►'}
        </button>
        <button
          onClick={toggleRightPanel}
          className={styles.toggleButton}
          aria-label="Toggle analysis panel"
        >
          {showRightPanel ? '►' : '◄'}
        </button>
      </div>
    </div>
  );
};

export default EditorPage;

