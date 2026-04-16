import React from 'react';
import { FiBold, FiCode, FiItalic } from 'react-icons/fi';

export interface ToolbarButton {
  id: string;
  tooltip: string;
  icon: React.ReactNode;
  format: string;
}

export const toolbarConfig: ToolbarButton[] = [
  {
    id: 'bold',
    tooltip: 'Bold (Ctrl+B)',
    icon: <FiBold />,
    format: 'bold'
  },
  {
    id: 'italic',
    tooltip: 'Italic (Ctrl+I)',
    icon: <FiItalic />,
    format: 'italic'
  },
  {
    id: 'code',
    tooltip: 'Code (Ctrl+`)',
    icon: <FiCode />,
    format: 'code'
  }
];
