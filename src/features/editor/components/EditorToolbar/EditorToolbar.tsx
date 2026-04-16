import { useEditor } from '@/providers/EditorProvider';
import { useProject } from '@/providers/ProjectProvider';
import { formattingState, shortcutPreferencesState } from '@/store/editorStore';
import {
  BarChart,
  Bold,
  Code,
  Eye,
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
  Upload,
} from 'lucide-react';
import React, { useCallback, useMemo } from 'react';
import { useRecoilState } from 'recoil';
import useToolbarShortcuts from '../../hooks/useToolbarShortcuts';
import styles from './EditorToolbar.module.scss';

export interface ToolbarPlugin {
  id: string;
  position: 'left' | 'right' | 'format';
  priority: number;
  button: ToolbarButton;
}

interface ToolbarButton {
  icon: React.ReactNode;
  label: string;
  shortcut: string;
  action: () => void;
  isActive?: boolean;
}

interface EditorToolbarProps {
  onSave: () => void;
  onFocusModeToggle: () => void;
  onStatsToggle: () => void;
  isFocusMode: boolean;
  showStats: boolean;
  onFileUploadClick: () => void;
  markdownEnabled?: boolean;
  collaborativeMode?: boolean;
  plugins?: ToolbarPlugin[];
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  onSave,
  onFocusModeToggle,
  onStatsToggle,
  isFocusMode,
  showStats,
  onFileUploadClick,
  markdownEnabled = true,
  collaborativeMode = false,
  plugins = [],
}) => {
  const { model, undo, redo } = useEditor();
  const { currentProject } = useProject();
  const [formatting] = useRecoilState(formattingState);
  const [shortcuts] = useRecoilState(shortcutPreferencesState);

  const insertText = useCallback(
    (before: string, after = '') => {
      if (!model) {
        return;
      }

      const selection = model.getSelection();
      if (!selection) {
        return;
      }

      const text = model.getValueInRange(selection);
      const newText = `${before}${text}${after}`;
      model.pushEditOperations([], [{ range: selection, text: newText }], () => null);
    },
    [model]
  );

  // Register keyboard shortcuts
  useToolbarShortcuts({
    bold: () => insertText('**', '**'),
    italic: () => insertText('*', '*'),
    code: () => insertText('`', '`'),
    link: () => insertText('[', '](url)'),
    bulletList: () => insertText('- '),
    numberedList: () => insertText('1. '),
    quote: () => insertText('> '),
    h1: () => insertText('# '),
    h2: () => insertText('## '),
    h3: () => insertText('### '),
    save: onSave,
    undo,
    redo,
  });

  const formatButtons: ToolbarButton[] = [
    {
      icon: <Bold className="w-4 h-4" />,
      label: 'Bold',
      shortcut: shortcuts.bold || 'Ctrl+B',
      action: () => insertText('**', '**'),
    },
    {
      icon: <Italic className="w-4 h-4" />,
      label: 'Italic',
      shortcut: shortcuts.italic || 'Ctrl+I',
      action: () => insertText('*', '*'),
    },
    {
      icon: <Code className="w-4 h-4" />,
      label: 'Code',
      shortcut: shortcuts.code || 'Ctrl+`',
      action: () => insertText('`', '`'),
    },
    {
      icon: <Link className="w-4 h-4" />,
      label: 'Link',
      shortcut: shortcuts.link || 'Ctrl+K',
      action: () => insertText('[', '](url)'),
    },
    {
      icon: <List className="w-4 h-4" />,
      label: 'Bullet List',
      shortcut: shortcuts.bulletList || 'Ctrl+U',
      action: () => insertText('- '),
    },
    {
      icon: <ListOrdered className="w-4 h-4" />,
      label: 'Numbered List',
      shortcut: shortcuts.numberedList || 'Ctrl+Shift+7',
      action: () => insertText('1. '),
    },
    {
      icon: <Quote className="w-4 h-4" />,
      label: 'Quote',
      shortcut: shortcuts.quote || 'Ctrl+Shift+.',
      action: () => insertText('> '),
    },
    {
      icon: <Heading1 className="w-4 h-4" />,
      label: 'Heading 1',
      shortcut: shortcuts.h1 || 'Ctrl+1',
      action: () => insertText('# '),
    },
    {
      icon: <Heading2 className="w-4 h-4" />,
      label: 'Heading 2',
      shortcut: shortcuts.h2 || 'Ctrl+2',
      action: () => insertText('## '),
    },
    {
      icon: <Heading3 className="w-4 h-4" />,
      label: 'Heading 3',
      shortcut: shortcuts.h3 || 'Ctrl+3',
      action: () => insertText('### '),
    },
  ];

  const historyButtons: ToolbarButton[] = [
    {
      icon: <Undo className="w-4 h-4" />,
      label: 'Undo',
      shortcut: shortcuts.undo || 'Ctrl+Z',
      action: undo,
    },
    {
      icon: <Redo className="w-4 h-4" />,
      label: 'Redo',
      shortcut: shortcuts.redo || 'Ctrl+Shift+Z',
      action: redo,
    },
    {
      icon: <Save className="w-4 h-4" />,
      label: 'Save',
      shortcut: shortcuts.save || 'Ctrl+S',
      action: onSave,
    },
  ];

  const allButtons = useMemo(() => {
    const defaultButtons = {
      format: formatButtons,
      left: historyButtons,
      right: [
        {
          icon: <Upload className="w-4 h-4" />,
          label: 'Upload File',
          shortcut: '',
          action: onFileUploadClick,
        },
        {
          icon: <BarChart className="w-4 h-4" />,
          label: 'Toggle Stats Panel',
          shortcut: '',
          action: onStatsToggle,
          isActive: showStats,
        },
        {
          icon: <Eye className="w-4 h-4" />,
          label: 'Focus Mode',
          shortcut: '',
          action: onFocusModeToggle,
          isActive: isFocusMode,
        },
      ],
    };

    // Merge plugins based on position and priority
    return {
      format: [
        ...defaultButtons.format,
        ...plugins
          .filter(p => p.position === 'format')
          .sort((a, b) => b.priority - a.priority)
          .map(p => p.button),
      ],
      left: [
        ...defaultButtons.left,
        ...plugins
          .filter(p => p.position === 'left')
          .sort((a, b) => b.priority - a.priority)
          .map(p => p.button),
      ],
      right: [
        ...plugins
          .filter(p => p.position === 'right')
          .sort((a, b) => b.priority - a.priority)
          .map(p => p.button),
        ...defaultButtons.right,
      ],
    };
  }, [
    formatButtons,
    historyButtons,
    plugins,
    onFileUploadClick,
    onStatsToggle,
    showStats,
    onFocusModeToggle,
    isFocusMode,
  ]);

  return (
    <div className={styles.toolbar}>
      <div className={styles.leftGroup}>
        {allButtons.left.map(button => (
          <button
            key={button.label}
            onClick={button.action}
            className={styles.toolbarButton}
            title={`${button.label}${button.shortcut ? ` (${button.shortcut})` : ''}`}
          >
            {button.icon}
          </button>
        ))}
        <div className={styles.divider} />
        {markdownEnabled &&
          allButtons.format.map(button => (
            <button
              key={button.label}
              onClick={button.action}
              className={`${styles.toolbarButton} ${button.isActive ? styles.active : ''}`}
              title={`${button.label}${button.shortcut ? ` (${button.shortcut})` : ''}`}
            >
              {button.icon}
            </button>
          ))}
      </div>
      <div className={styles.rightGroup}>
        {allButtons.right.map(button => (
          <button
            key={button.label}
            onClick={button.action}
            className={`${styles.toolbarButton} ${button.isActive ? styles.active : ''}`}
            title={`${button.label}${button.shortcut ? ` (${button.shortcut})` : ''}`}
          >
            {button.icon}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EditorToolbar;
