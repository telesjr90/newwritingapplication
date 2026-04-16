import { useEditor } from '@/providers/EditorProvider';
import { useProject } from '@/providers/ProjectProvider';
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link,
  List,
  ListOrdered,
  Quote,
  Redo,
  Save,
  Undo,
} from 'lucide-react';
import React from 'react';

interface ToolbarButton {
  icon: React.ReactNode;
  label: string;
  shortcut: string;
  action: () => void;
}

export function EditorToolbar() {
  const { saveContent, undo, redo, updateContent, model } = useEditor();
  const { currentProject } = useProject();

  const insertText = (before: string, after = '') => {
    if (!model) {
      return;
    }

    const selection = model.getSelection();
    if (!selection) {
      return;
    }

    const text = model.getValueInRange(selection);
    const newText = `${before}${text}${after}`;
    model.pushEditOperations(
      [],
      [
        {
          range: selection,
          text: newText,
        },
      ],
      () => null
    );
  };

  const buttons: ToolbarButton[] = [
    {
      icon: <Bold className="w-4 h-4" />,
      label: 'Bold',
      shortcut: 'Ctrl+B',
      action: () => insertText('**', '**'),
    },
    {
      icon: <Italic className="w-4 h-4" />,
      label: 'Italic',
      shortcut: 'Ctrl+I',
      action: () => insertText('*', '*'),
    },
    {
      icon: <Code className="w-4 h-4" />,
      label: 'Code',
      shortcut: 'Ctrl+`',
      action: () => insertText('`', '`'),
    },
    {
      icon: <Link className="w-4 h-4" />,
      label: 'Link',
      shortcut: 'Ctrl+K',
      action: () => insertText('[', '](url)'),
    },
    {
      icon: <List className="w-4 h-4" />,
      label: 'Bullet List',
      shortcut: 'Ctrl+U',
      action: () => insertText('- '),
    },
    {
      icon: <ListOrdered className="w-4 h-4" />,
      label: 'Numbered List',
      shortcut: 'Ctrl+Shift+7',
      action: () => insertText('1. '),
    },
    {
      icon: <Quote className="w-4 h-4" />,
      label: 'Quote',
      shortcut: 'Ctrl+Shift+.',
      action: () => insertText('> '),
    },
    {
      icon: <Heading1 className="w-4 h-4" />,
      label: 'Heading 1',
      shortcut: 'Ctrl+1',
      action: () => insertText('# '),
    },
    {
      icon: <Heading2 className="w-4 h-4" />,
      label: 'Heading 2',
      shortcut: 'Ctrl+2',
      action: () => insertText('## '),
    },
    {
      icon: <Heading3 className="w-4 h-4" />,
      label: 'Heading 3',
      shortcut: 'Ctrl+3',
      action: () => insertText('### '),
    },
  ];

  const historyButtons: ToolbarButton[] = [
    {
      icon: <Undo className="w-4 h-4" />,
      label: 'Undo',
      shortcut: 'Ctrl+Z',
      action: undo,
    },
    {
      icon: <Redo className="w-4 h-4" />,
      label: 'Redo',
      shortcut: 'Ctrl+Shift+Z',
      action: redo,
    },
    {
      icon: <Save className="w-4 h-4" />,
      label: 'Save',
      shortcut: 'Ctrl+S',
      action: saveContent,
    },
  ];

  return (
    <div className="flex items-center gap-1 p-2 border-b bg-background">
      <div className="flex items-center gap-1">
        {historyButtons.map(button => (
          <button
            key={button.label}
            onClick={button.action}
            className="p-2 hover:bg-accent rounded-md transition-colors"
            title={`${button.label} (${button.shortcut})`}
          >
            {button.icon}
          </button>
        ))}
      </div>
      <div className="w-px h-6 bg-border mx-2" />
      <div className="flex items-center gap-1 flex-wrap">
        {buttons.map(button => (
          <button
            key={button.label}
            onClick={button.action}
            className="p-2 hover:bg-accent rounded-md transition-colors"
            title={`${button.label} (${button.shortcut})`}
          >
            {button.icon}
          </button>
        ))}
      </div>
    </div>
  );
}
