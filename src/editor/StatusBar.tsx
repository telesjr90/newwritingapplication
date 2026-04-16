import React from 'react';

interface StatusBarProps {
  content: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({ content }) => {
  const getWordCount = (text: string): number => {
    return text
      .trim()
      .split(/\s+/)
      .filter(word => word.length > 0).length;
  };

  const getReadingTime = (wordCount: number): number => {
    // Average reading speed: 200 words per minute
    return Math.ceil(wordCount / 200);
  };

  const wordCount = getWordCount(content);
  const readingTime = getReadingTime(wordCount);

  return (
    <div className="status-bar">
      <span>Words: {wordCount}</span>
      <span>Characters: {content.length}</span>
      <span>Reading time: {readingTime} min</span>
    </div>
  );
};
