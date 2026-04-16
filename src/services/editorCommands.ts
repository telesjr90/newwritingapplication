import type { editor } from 'monaco-editor';

export interface EditorCommand {
  id: string;
  label: string;
  keybinding: number;
  handler: () => void;
}

export interface EditorAction {
  id: string;
  label: string;
  keybindings: number[];
  run: (editor: editor.IStandaloneCodeEditor) => void;
}

export const createEditorCommand = (
  monaco: typeof import('monaco-editor'),
  editor: editor.IStandaloneCodeEditor,
  command: EditorCommand
) => {
  editor.addCommand(command.keybinding, command.handler);
};

export const registerEditorAction = (
  monaco: typeof import('monaco-editor'),
  action: EditorAction
) => {
  monaco.editor.registerCommand(
    action.id,
    (editor: editor.IStandaloneCodeEditor) => action.run(editor)
  );
};

export const createDefaultCommands = (
  monaco: typeof import('monaco-editor'),
  editor: editor.IStandaloneCodeEditor,
  handlers: {
    onSave?: () => void;
    onFormat?: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
    onFind?: () => void;
  } = {}
): EditorCommand[] => {
  const { KeyMod, KeyCode } = monaco;

  const commands: EditorCommand[] = [
    {
      id: 'editor.action.save',
      label: 'Save',
      keybinding: KeyMod.CtrlCmd | KeyCode.KeyS,
      handler: () => handlers.onSave?.(),
    },
    {
      id: 'editor.action.format',
      label: 'Format Document',
      keybinding: KeyMod.Shift | KeyMod.Alt | KeyCode.KeyF,
      handler: () => handlers.onFormat?.(),
    },
    {
      id: 'editor.action.undo',
      label: 'Undo',
      keybinding: KeyMod.CtrlCmd | KeyCode.KeyZ,
      handler: () => handlers.onUndo?.(),
    },
    {
      id: 'editor.action.redo',
      label: 'Redo',
      keybinding: KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.KeyZ,
      handler: () => handlers.onRedo?.(),
    },
    {
      id: 'editor.action.find',
      label: 'Find',
      keybinding: KeyMod.CtrlCmd | KeyCode.KeyF,
      handler: () => handlers.onFind?.(),
    },
  ];

  commands.forEach(command => createEditorCommand(monaco, editor, command));
  return commands;
};
