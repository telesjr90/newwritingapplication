interface AnalysisDecorations {
  // Decoration types
  characterHighlight: monaco.editor.IModelDecorationOptions;
  chapterMarker: monaco.editor.IModelDecorationOptions;
  themeIndicator: monaco.editor.IModelDecorationOptions;

  // Performance-optimized updates
  updateDecorations(
    decorations: EditorDecoration[],
    options: {
      debounce?: number;
      priority?: 'high' | 'low';
    }
  ): void;
}
