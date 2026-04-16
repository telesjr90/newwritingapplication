import React, { useRef, useEffect } from 'react';
import { HighlightInfo } from '@/components/writing/types/writing';

interface TextHighlighterProps {
  content: string;
  highlights: HighlightInfo[];
  onContentChange: (content: string) => void;
  onHighlightClick: (highlight: HighlightInfo) => void;
}

export const TextHighlighter: React.FC<TextHighlighterProps> = ({
  content,
  highlights,
  onContentChange,
  onHighlightClick,
}) => {
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.style.height = 'auto';
      editorRef.current.style.height = `${editorRef.current.scrollHeight}px`;
    }
  }, [content]);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    onContentChange(event.target.value);
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    const text = event.clipboardData.getData('text/plain');
    const selectionStart = event.currentTarget.selectionStart;
    const selectionEnd = event.currentTarget.selectionEnd;
    
    const newContent = 
      content.substring(0, selectionStart) +
      text +
      content.substring(selectionEnd);
    
    onContentChange(newContent);

    // Set cursor position after paste
    setTimeout(() => {
      if (editorRef.current) {
        const newPosition = selectionStart + text.length;
        editorRef.current.selectionStart = editorRef.current.selectionEnd = newPosition;
      }
    }, 0);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const start = event.currentTarget.selectionStart;
      const end = event.currentTarget.selectionEnd;
      const newContent = content.substring(0, start) + '    ' + content.substring(end);
      onContentChange(newContent);
      
      // Reset cursor position
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.selectionStart = editorRef.current.selectionEnd = start + 4;
        }
      }, 0);
    }
  };

  return (
    <div className="text-highlighter">
      <div className="editor-container">
        <textarea
          ref={editorRef}
          value={content}
          onChange={handleChange}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          className="editor"
          placeholder="Start writing here..."
          spellCheck={true}
          autoFocus
          style={{
            width: '100%',
            minHeight: '300px',
            padding: '1rem',
            fontSize: '1rem',
            lineHeight: '1.5',
            border: '1px solid #e2e8f0',
            borderRadius: '0.375rem',
            resize: 'vertical',
            outline: 'none',
            backgroundColor: '#ffffff',
            position: 'relative',
            zIndex: 1
          }}
        />
        <div 
          className="highlights-layer" 
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'none',
            zIndex: 0
          }}
        >
          {highlights.map((highlight) => (
            <mark
              key={highlight.id}
              className={`highlight highlight-${highlight.severity}`}
              onClick={() => onHighlightClick(highlight)}
              title={highlight.message}
              style={{
                backgroundColor: 'rgba(255, 255, 0, 0.3)',
                position: 'absolute',
                pointerEvents: 'auto',
                cursor: 'pointer'
              }}
            >
              {content.slice(highlight.start, highlight.end)}
            </mark>
          ))}
        </div>
      </div>
    </div>
  );
}; 
