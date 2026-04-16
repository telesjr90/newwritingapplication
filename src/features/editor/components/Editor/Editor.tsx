import { WEBSOCKET_CONFIG } from '@/config/websocket';
import { EditorFormatToolbar } from '@/features/editor/components/EditorFormatToolbar';
import { EditorStats } from '@/features/editor/components/EditorStats';
import { EditorToolbar } from '@/features/editor/components/EditorToolbar';
import { EditorStatusBar } from '@/features/editor/components/StatusBar';
import { useAutoSave } from '@/features/editor/hooks/useAutoSave';
import { useCollaboration } from '@/features/editor/hooks/useCollaboration';
import { useEditorAnalysis } from '@/features/editor/hooks/useEditorAnalysis';
import { useEditorShortcuts } from '@/features/editor/hooks/useEditorShortcuts';
import { useWordCount } from '@/features/editor/hooks/useWordCount';
import { DocumentManager } from '@/features/editor/utils/DocumentManager';
import { useWebSocket } from '@/hooks/core/useWebSocket/useWebSocket';
import { useEditorStore } from '@/store/editorStore';
import { MemoryManager } from '@/utils/performance/MemoryManager';
import * as monaco from 'monaco-editor';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import styles from './Editor.module.scss';

// Initialize Monaco Editor
const initializeEditor = async (
  container: HTMLElement,
  options: monaco.editor.IStandaloneEditorConstructionOptions
): Promise<monaco.editor.IStandaloneCodeEditor> => {
  const editor = monaco.editor.create(container, {
    ...options,
    automaticLayout: true,
  });

  return editor;
};

// Cleanup function for editor disposal
const disposeEditor = (editor?: monaco.editor.IStandaloneCodeEditor): void => {
  if (editor) {
    editor.dispose();
  }
};

interface DocumentSegment {
  id: string;
  title: string;
  content: string;
  startLine: number;
  endLine: number;
}

export interface EditorProps {
  initialContent?: string;
  onChange?: (content: string) => void;
  onSave?: () => void;
  documentManager: DocumentManager;
  memoryManager: MemoryManager;
  isLoading?: boolean;
  autoSaveInterval?: number;
  allowedFileTypes?: string[];
}

export const Editor: React.FC<EditorProps> = ({
  initialContent = '',
  onChange,
  onSave,
  documentManager,
  memoryManager,
  isLoading = false,
  autoSaveInterval = 3000,
  allowedFileTypes = ['.txt', '.md', '.doc', '.docx'],
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorInstanceRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const editorMountedRef = useRef(false);
  const {
    content,
    setContent,
    viewState,
    setViewState,
    analysisResult,
    analysisStatus,
    error: analysisError,
  } = useEditorStore();
  const [segments, setSegments] = useState<DocumentSegment[]>([]);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [showStats, setShowStats] = useState(true);
  const [error, setError] = useState<string>('');
  const [fontSize, setFontSize] = useState(14);

  // Analysis state
  const [lastAnalysisState, setLastAnalysisState] = useState<{
    sentiment?: number;
    complexity?: number;
    readability?: number;
  }>({});

  const { analysis, isAnalyzing } = useEditorAnalysis({
    content: content,
    segments,
    documentId: documentManager.getCurrentDocumentId?.() || 'default',
    lastAnalysisState,
    onAnalysisComplete: newAnalysis => {
      setLastAnalysisState(prev => ({
        ...prev,
        ...newAnalysis,
      }));
    },
  });

  // Use custom hooks
  const { wordCount, charCount } = useWordCount(content);
  const { isEditing, lastSaved } = useAutoSave({
    value: content,
    onSave: onChange,
    delay: autoSaveInterval,
    enabled: true,
  });
  const { connected, collaborators } = useCollaboration('document-id');

  // Helper function to determine readability level
  const getReadabilityLevel = (score: number): string => {
    if (score >= 90) {
      return 'Very Easy';
    }
    if (score >= 80) {
      return 'Easy';
    }
    if (score >= 70) {
      return 'Fairly Easy';
    }
    if (score >= 60) {
      return 'Standard';
    }
    if (score >= 50) {
      return 'Fairly Difficult';
    }
    if (score >= 30) {
      return 'Difficult';
    }
    return 'Very Difficult';
  };

  // Handle analysis updates from WebSocket
  const handleAnalysisUpdate = useCallback(
    (data: any) => {
      try {
        if (data.type === 'analysis') {
          setLastAnalysisState(prev => ({
            ...prev,
            sentiment: data.payload.sentiment,
            complexity: data.payload.complexity,
            readability: data.payload.readability,
          }));

          // Update stats for EditorStats component
          const stats = {
            words: wordCount,
            sentences: Math.ceil(wordCount / 15),
            paragraphs: Math.ceil(wordCount / 100),
            readability: {
              grade: data.payload.readability || 0,
              level: getReadabilityLevel(data.payload.readability || 0),
            },
            sentiment: data.payload.sentiment || 0,
            complexity: data.payload.complexity || 0,
            emotions: data.payload.emotions || [],
            themes: data.payload.themes || [],
            entities: data.payload.entities || [],
            keywords: data.payload.keywords || [],
          };

          // Update document manager with analysis results
          void documentManager.updateAnalysis(stats);
        } else if (data.type === 'error') {
          setError(data.payload.message || 'Analysis error occurred');
        }
      } catch (error) {
        console.error('Failed to process analysis update:', error);
        setError('Failed to process analysis update');
      }
    },
    [documentManager, wordCount, getReadabilityLevel]
  );

  const { sendMessage, reconnectAttempts } = useWebSocket(WEBSOCKET_CONFIG.analysisUrl, {
    onMessage: handleAnalysisUpdate,
    onConnect: () => setError(null),
    onDisconnect: () => setError('Connection to analysis service lost. Attempting to reconnect...'),
    onError: () => setError('Failed to connect to analysis service. Retrying...'),
    autoReconnect: true,
    maxReconnectAttempts: 5,
  });

  useEffect(() => {
    if (reconnectAttempts >= WEBSOCKET_CONFIG.reconnectOptions.maxReconnectAttempts) {
      setError(
        'Failed to connect to analysis service after multiple attempts. Please try again later.'
      );
    }
  }, [reconnectAttempts]);

  // Handle editor content changes
  const handleEditorChange = useCallback(
    (newContent: string) => {
      setContent(newContent);
      if (onChange) {
        onChange(newContent);
      }

      // Update content for analysis
      void documentManager.updateContent(newContent);

      // Update segments for analysis
      const lines = newContent.split('\n');
      const newSegments: DocumentSegment[] = [];
      let currentSegment: DocumentSegment | null = null;

      for (let index = 0; index < lines.length; index++) {
        const line = lines[index];
        if (line.startsWith('# ')) {
          if (currentSegment) {
            currentSegment.endLine = index - 1;
            newSegments.push(currentSegment);
          }
          currentSegment = {
            id: `segment-${newSegments.length + 1}`,
            title: line.replace('# ', '').trim(),
            content: line,
            startLine: index,
            endLine: lines.length - 1,
          };
        } else if (currentSegment) {
          currentSegment.content += '\n' + line;
        } else {
          currentSegment = {
            id: 'segment-1',
            title: 'Untitled',
            content: line,
            startLine: index,
            endLine: lines.length - 1,
          };
        }
      }

      if (currentSegment) {
        newSegments.push(currentSegment);
      }

      setSegments(newSegments);
    },
    [onChange, documentManager, setContent]
  );

  // Initialize editor
  useEffect(() => {
    let mounted = true;

    const initEditor = async (): Promise<void> => {
      if (!editorRef.current || editorMountedRef.current) {
        return;
      }

      try {
        editorMountedRef.current = true;

        const editor = await initializeEditor(editorRef.current, {
          value: initialContent,
          language: 'markdown',
          fontSize,
          wordWrap: 'on',
          minimap: { enabled: false },
          lineNumbers: 'on',
          renderLineHighlight: 'line',
          hideCursorInOverviewRuler: false,
          overviewRulerBorder: false,
          overviewRulerLanes: 0,
          scrollbar: {
            vertical: 'visible',
            horizontal: 'visible',
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
            useShadows: false,
          },
          contextmenu: false,
          folding: false,
          glyphMargin: false,
          lineDecorationsWidth: 0,
          lineNumbersMinChars: 3,
          renderFinalNewline: 'on',
          roundedSelection: true,
          theme: 'vs-light',
          padding: { top: 8, bottom: 8 },
          automaticLayout: true,
          fixedOverflowWidgets: true,
          renderWhitespace: 'none',
          renderControlCharacters: false,
          disableLayerHinting: false,
          selectionHighlight: true,
          occurrencesHighlight: false,
          renderValidationDecorations: 'on',
          renderIndentGuides: false,
          bracketPairColorization: { enabled: false },
          mouseWheelZoom: false,
          cursorBlinking: 'solid',
          cursorStyle: 'line',
          cursorWidth: 2,
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: false,
          mouseStyle: 'text',
          mouseWheelScrollSensitivity: 1,
          quickSuggestions: false,
          suggest: {
            showWords: false,
          },
          layers: {
            decorations: {
              enabled: false,
            },
          },
          pixelRatio: 1,
          experimentalWhitespaceRendering: 'off',
          disableMonospaceOptimizations: false,
          fontLigatures: false,
          fontFamily: "'Roboto Mono', monospace",
          useLayerHinting: false,
          gpuAcceleration: 'off',
          fastScrollSensitivity: 5,
          colorDecorators: false,
          definitionLinkOccurrences: false,
          scrollBeyondLastLine: false,
          scrollBeyondLastColumn: 0,
          multiCursorModifier: 'alt',
          multiCursorMergeOverlapping: false,
          multiCursorPaste: 'spread',
          accessibilitySupport: 'off',
          find: {
            seedSearchStringFromSelection: false,
            autoFindInSelection: 'never',
            addExtraSpaceOnTop: false,
          },
          links: false,
          hover: {
            enabled: false,
          },
          comments: {
            insertSpace: false,
          },
          emptySelectionClipboard: false,
          dragAndDrop: false,
          parameterHints: {
            enabled: false,
          },
        });

        editorInstanceRef.current = editor;

        if (editor) {
          // Set up content change listener
          editor.onDidChangeModelContent(() => {
            const newContent = editor.getValue();
            handleEditorChange(newContent);
          });

          // Set up view state change listener
          editor.onDidScrollChange(() => {
            const viewState = editor.saveViewState();
            if (viewState) {
              setViewState(viewState);
            }
          });

          // Handle selection changes for targeted analysis
          editor.onDidChangeCursorSelection(() => {
            const selection = editor.getSelection();
            if (selection) {
              const selectedText = editor.getModel()?.getValueInRange(selection) || '';
              if (selectedText.trim()) {
                void documentManager.analyzeSelection?.({
                  text: selectedText,
                  range: {
                    startLine: selection.startLineNumber,
                    startColumn: selection.startColumn,
                    endLine: selection.endLineNumber,
                    endColumn: selection.endColumn,
                  },
                });
              }
            }
          });
        }

        // Register cleanup with memory manager
        const editorDisposable = {
          dispose: () => {
            disposeEditor(editorInstanceRef.current);
            documentManager.dispose?.();
          },
        };

        memoryManager.registerDisposable(editorDisposable);
      } catch (error) {
        if (mounted) {
          console.error('Failed to initialize editor:', error);
          setError('Failed to initialize editor');
        }
      }
    };

    void initEditor();

    return () => {
      mounted = false;
      editorMountedRef.current = false;
      disposeEditor(editorInstanceRef.current);
    };
  }, [documentManager, memoryManager, initialContent, fontSize, handleEditorChange, setViewState]);

  // Load document segments
  useEffect(() => {
    const loadSegments = async (): Promise<void> => {
      if (!content) {
        return;
      }

      const lines = content.split('\n');
      const newSegments: DocumentSegment[] = [];
      let currentSegment: DocumentSegment | null = null;

      for (let index = 0; index < lines.length; index++) {
        const line = lines[index];
        if (line.startsWith('# ')) {
          if (currentSegment) {
            currentSegment.endLine = index - 1;
            newSegments.push(currentSegment);
            await documentManager.loadSegment(newSegments.length - 1);
          }
          currentSegment = {
            id: `segment-${newSegments.length + 1}`,
            title: line.replace('# ', '').trim(),
            content: '',
            startLine: index,
            endLine: lines.length - 1,
          };
        }
      }

      if (currentSegment) {
        newSegments.push(currentSegment);
        await documentManager.loadSegment(newSegments.length - 1);
      }

      setSegments(newSegments);
    };

    void loadSegments();
  }, [content, documentManager]);

  const handleSaveClick = (): void => {
    onSave?.();
  };

  const toggleFocusMode = () => {
    setIsFocusMode(prev => !prev);
  };

  const toggleStats = () => {
    setShowStats(prev => !prev);
  };

  // Register keyboard shortcuts
  useEditorShortcuts({
    onSave: handleSaveClick,
    onFocusMode: toggleFocusMode,
    onFileUpload: () => setShowFileUpload(true),
  });

  // Add format handler
  type FormatAction = 'bold' | 'italic' | 'underline' | 'code' | 'link';

  const handleFormat = (action: FormatAction): void => {
    if (!editorInstanceRef.current) {
      return;
    }

    const editor = editorInstanceRef.current;
    const selection = editor.getSelection();

    if (!selection) {
      return;
    }

    const selectedText = editor.getModel()?.getValueInRange(selection) || '';
    let newText = selectedText;

    switch (action) {
      case 'bold':
        newText = `**${selectedText}**`;
        break;
      case 'italic':
        newText = `*${selectedText}*`;
        break;
      case 'underline':
        newText = `_${selectedText}_`;
        break;
      case 'code':
        newText = `\`${selectedText}\``;
        break;
      case 'link':
        newText = `[${selectedText}](url)`;
        break;
    }

    editor.executeEdits('format', [
      {
        range: selection,
        text: newText,
        forceMoveMarkers: true,
      },
    ]);
  };

  if (isLoading) {
    return <div className={styles.loading}>Loading editor...</div>;
  }

  const readTime = `${Math.ceil(wordCount / 200)} min`; // Assuming 200 words per minute reading speed

  // Prepare stats for EditorStats component
  const stats = {
    words: wordCount,
    sentences: Math.ceil(wordCount / 15),
    paragraphs: Math.ceil(wordCount / 100),
    readability: {
      grade: analysisResult?.readingTime || 0,
      level: getReadabilityLevel(analysisResult?.readingTime || 0),
    },
    sentiment: analysisResult?.suggestions?.length || 0,
    complexity: analysisResult?.characterCount || 0,
    emotions: [],
    themes: analysisResult?.structureAnalysis?.throughlines || [],
    entities: analysisResult?.structureAnalysis?.characterArcs || [],
    keywords: analysisResult?.structureAnalysis?.plotPoints || [],
  };

  // Update handleReferenceClick function
  interface Reference {
    id: string;
    type: string;
    text: string;
    context?: string;
  }

  const handleReferenceClick = (reference: Reference): void => {
    if (!editorInstanceRef.current) {
      return;
    }

    const editor = editorInstanceRef.current;
    const model = editor.getModel();

    if (!model) {
      return;
    }

    // Find the reference in the text and highlight it
    const matches = model.findMatches(reference.text, true, false, true, null, true);
    if (matches.length > 0) {
      editor.setSelection(matches[0].range);
      editor.revealRangeInCenter(matches[0].range);
    }
  };

  return (
    <div className={`${styles.editorContainer} ${isFocusMode ? styles.focusMode : ''}`}>
      <EditorToolbar
        onSave={handleSaveClick}
        onFocusModeToggle={toggleFocusMode}
        isFocusMode={isFocusMode}
        onStatsToggle={toggleStats}
        showStats={showStats}
        onFileUploadClick={() => setShowFileUpload(true)}
      />
      <div className={styles.mainPanel}>
        <div className={styles.contentArea}>
          {showStats && (
            <div className={styles.statsPanel}>
              <EditorStats stats={stats} onReferenceClick={handleReferenceClick} />
            </div>
          )}
          <div className={styles.editorContent}>
            <EditorFormatToolbar
              onFormat={handleFormat}
              fontSize={fontSize}
              onFontSizeChange={setFontSize}
            />
            <div ref={editorRef} className={styles.editor} data-testid="monaco-editor" />
          </div>
        </div>
        <div className={styles.bottomPanel}>
          <EditorStatusBar
            wordCount={wordCount}
            characterCount={charCount}
            readTime={readTime}
            sentiment={analysisResult?.suggestions?.length || 0}
            complexity={analysisResult?.characterCount || 0}
            readability={analysisResult?.readingTime || 0}
            isAnalyzing={analysisStatus === 'analyzing'}
            position={cursorPosition}
            connected={connected}
            isEditing={isEditing}
            lastSaved={lastSaved}
            error={analysisError}
          />
        </div>
      </div>
    </div>
  );
};
