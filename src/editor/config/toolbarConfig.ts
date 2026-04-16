export interface ToolbarButton {
  id: string;
  label: string;
  icon?: string;
  format: string;
}

export const toolbarConfig: ToolbarButton[] = [
  {
    id: 'bold',
    label: 'Bold',
    icon: 'format_bold',
    format: 'bold'
  },
  {
    id: 'italic',
    label: 'Italic',
    icon: 'format_italic',
    format: 'italic'
  },
  {
    id: 'underline',
    label: 'Underline',
    icon: 'format_underlined',
    format: 'underline'
  },
  {
    id: 'heading1',
    label: 'Heading 1',
    icon: 'looks_one',
    format: 'h1'
  },
  {
    id: 'heading2',
    label: 'Heading 2',
    icon: 'looks_two',
    format: 'h2'
  }
];
