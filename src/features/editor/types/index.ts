export interface EditorState {
  // Document content
  content: string;
  isDirty: boolean;
  isSaving: boolean;
  lastSaved: string | null;

  // Editor state
  selection: [number, number];
  language: string;
  path: string | null;

  // Monaco instance
  monaco: editor.IStandaloneCodeEditor | null;

  // Collaboration
  collaborators: string[];

  // History
  history: string[];
  canUndo: boolean;
  canRedo: boolean;
}

export interface EditorProps {
  initialContent?: string;
  onChange?: (content: string) => void;
  onSave?: (content: string) => void;
  readOnly?: boolean;
  collaborationEnabled?: boolean;
}

export interface EditorPresenterProps extends EditorProps {
  content: string;
  selection: [number, number];
  isLoading: boolean;
  onContentChange: (content: string) => void;
  onSelectionChange: (selection: [number, number]) => void;
}

export interface EditorToolbarProps {
  selection: [number, number];
  onFormatClick: (format: string) => void;
  onUndoClick: () => void;
  onRedoClick: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export interface ContentAreaProps {
  content: string;
  selection: [number, number];
  onChange: (content: string) => void;
  onSelectionChange: (selection: [number, number]) => void;
  readOnly?: boolean;
}

export interface StatusBarProps {
  isLoading: boolean;
  isSaved: boolean;
  lastSaved?: Date;
  collaborators: string[];
}

export interface EditorAction {
  type: string;
  payload?: any;
}

export interface EditorSelectors {
  selectContent: (state: RootState) => string;
  selectIsDirty: (state: RootState) => boolean;
  selectIsSaving: (state: RootState) => boolean;
  selectLastSaved: (state: RootState) => string | null;
  selectLanguage: (state: RootState) => string;
  selectPath: (state: RootState) => string | null;
  selectCollaborators: (state: RootState) => string[];
  selectCanUndo: (state: RootState) => boolean;
  selectCanRedo: (state: RootState) => boolean;
}
