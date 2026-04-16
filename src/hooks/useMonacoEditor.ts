import * as monaco from 'monaco-editor';
import { useCallback, useEffect, useState } from 'react';

export interface MonacoEditorConfig {
  theme?: string;
  language?: string;
}

export const useMonacoEditor = () => {
  const [isInitialized, setIsInitialized] = useState(false);

  const initializeMonaco = useCallback(
    async (config: MonacoEditorConfig = {}) => {
      if (isInitialized) {
        return;
      }

      try {
        // Define the default theme
        monaco.editor.defineTheme('writingTheme', {
          base: 'vs',
          inherit: true,
          rules: [],
          colors: {
            'editor.background': '#ffffff',
            'editor.foreground': '#000000',
            'editor.lineHighlightBackground': '#f5f5f5',
            'editor.selectionBackground': '#b3d4fc',
            'editor.inactiveSelectionBackground': '#d4d4d4',
          },
        });

        // Define custom language if needed
        monaco.languages.register({ id: 'markdown' });

        // Set default configuration
        monaco.editor.setTheme(config.theme || 'writingTheme');

        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to initialize Monaco Editor:', error);
        throw error;
      }
    },
    [isInitialized]
  );

  useEffect(() => {
    // Cleanup
    return () => {
      const models = monaco.editor.getModels();
      models.forEach(model => model.dispose());
    };
  }, []);

  return {
    initializeMonaco,
    isInitialized,
  };
};
