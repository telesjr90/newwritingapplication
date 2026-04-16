import React from 'react';
import { MaterialIcon } from '../components/ui/MaterialIcon';

interface FormatButtonProps {
  icon: string;
  title: string;
  onClick: () => void;
  isActive?: boolean;
}

const FormatButton: React.FC<FormatButtonProps> = ({
  icon,
  title,
  onClick,
  isActive = false,
}) => (
  <button
    className={`format-button ${isActive ? 'active' : ''}`}
    onClick={onClick}
    title={title}
  >
    <MaterialIcon>{icon}</MaterialIcon>
  </button>
);

export const Toolbar: React.FC = () => {
  const [activeFormats, setActiveFormats] = React.useState<Set<string>>(
    new Set()
  );

  const toggleFormat = (format: string) => {
    setActiveFormats(prev => {
      const newFormats = new Set(prev);
      if (newFormats.has(format)) {
        newFormats.delete(format);
      } else {
        newFormats.add(format);
      }
      return newFormats;
    });
  };

  return (
    <div className="toolbar">
      <FormatButton
        icon="format_bold"
        title="Bold"
        onClick={() => toggleFormat('bold')}
        isActive={activeFormats.has('bold')}
      />
      <FormatButton
        icon="format_italic"
        title="Italic"
        onClick={() => toggleFormat('italic')}
        isActive={activeFormats.has('italic')}
      />
      <FormatButton
        icon="format_underlined"
        title="Underline"
        onClick={() => toggleFormat('underline')}
        isActive={activeFormats.has('underline')}
      />
      <div className="toolbar-divider" />
      <FormatButton
        icon="format_list_bulleted"
        title="Bullet List"
        onClick={() => toggleFormat('bullet')}
        isActive={activeFormats.has('bullet')}
      />
      <FormatButton
        icon="format_list_numbered"
        title="Numbered List"
        onClick={() => toggleFormat('number')}
        isActive={activeFormats.has('number')}
      />
    </div>
  );
};
