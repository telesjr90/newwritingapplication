import { Grid } from '@mui/material';
import React, { useState } from 'react';
import { useProgressStore } from '../progress/store';
import { AnalysisPanel } from './AnalysisPanel';
import { TextEditor } from './TextEditor';
import { TextAnalysis } from './types';

interface WritingWorkspaceProps {
  projectId: string;
  initialContent?: string;
}

export const WritingWorkspace: React.FC<WritingWorkspaceProps> = ({
  projectId,
  initialContent = '',
}) => {
  const [content, setContent] = useState(initialContent);
  const { updateMetrics } = useProgressStore();

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
  };

  const handleWordCountChange = (wordCount: number) => {
    updateMetrics({
      dailyWordCount: {
        current: wordCount,
        target: 1000,
        history: [
          {
            date: new Date(),
            count: wordCount,
          },
        ],
      },
    });
  };

  const handleAnalysisComplete = (analysis: TextAnalysis) => {
    updateMetrics({
      weeklyProgress: {
        current: content.length,
        target: 5000,
        completedGoals: 0,
        totalGoals: 0,
      },
    });
  };

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={8}>
        <TextEditor
          projectId={projectId}
          initialContent={content}
          onContentChange={handleContentChange}
          onWordCountChange={handleWordCountChange}
        />
      </Grid>
      <Grid item xs={12} md={4}>
        <AnalysisPanel
          content={content}
          onAnalysisComplete={handleAnalysisComplete}
        />
      </Grid>
    </Grid>
  );
};
