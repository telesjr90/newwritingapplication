/**
 * Editor Feature Exports
 * Provides a powerful Monaco-based editor with real-time analysis capabilities.
 */

// Components
export {
  AutoSaveIndicator,
  Editor,
  EditorFormatToolbar,
  EditorStats,
  EditorToolbar,
  FileUpload,
  FocusMode,
  FontControls,
  MonacoEditor,
  OutlinePanel,
  ReferenceModal,
  StatusBar,
  TextInput,
  WorldBuilder,
} from './components';

// Context
export { EditorProvider, useEditor } from './context/EditorContext';

// Config
export {
  DEFAULT_EDITOR_OPTIONS,
  EDITOR_THEMES,
  SUPPORTED_LANGUAGES,
  defaultConfig,
  getEditorTheme,
  isLanguageSupported,
} from './config/editorConfig';
export type { EditorTheme, SupportedLanguage } from './config/editorConfig';

// Hooks
export { useEditorState } from './hooks/useEditorState';
export type { EditorState } from './hooks/useEditorState';

// Types
export type {
  EditorConfig,
  EditorInstance,
  EditorProps,
  EditorSettings,
  EditorThemeConfig,
  FormatAction,
  Reference,
  ReferenceFile,
} from './types';

// Store
export {
  editorSlice,
  redo,
  resetEditor,
  setContent,
  setLanguage,
  setLastSaved,
  setMonacoInstance,
  setPath,
  setSaving,
  setSelection,
  undo,
  updateCollaborators,
} from './store/editorSlice';
export {
  selectCanRedo,
  selectCanUndo,
  selectCollaborators,
  selectIsLoading,
  selectLastSaved,
} from './store/selectors';

// Utils
export { DocumentManager } from './utils/DocumentManager';
export type { IEditorConfig } from './utils/EditorConfig';
