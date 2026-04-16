import { FeedbackPanelProps } from '@/components/analysis/types';
import { AnalysisEngine } from '@/utils/analysis/AnalysisEngine';
import {
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemText,
  Typography,
} from '@mui/material';
import React from 'react';

const FeedbackPanel: React.FC<FeedbackPanelProps> = ({ text }) => {
  const analysisEngine = new AnalysisEngine();
  const analysisResult = analysisEngine.analyzeText(text);

  return (
    <Card>
      <CardHeader title="Analysis Feedback" />
      <CardContent>
        <Typography variant="h6">Grammar Issues</Typography>
        <List>
          {analysisResult.grammarIssues.map((issue: string, index: number) => (
            <ListItem key={index}>
              <ListItemText primary={issue} />
            </ListItem>
          ))}
        </List>
        <Typography variant="h6">Style Suggestions</Typography>
        <List>
          {analysisResult.styleSuggestions.map(
            (suggestion: string, index: number) => (
              <ListItem key={index}>
                <ListItemText primary={suggestion} />
              </ListItem>
            )
          )}
        </List>
        <Typography variant="h6">Structure Feedback</Typography>
        <List>
          {analysisResult.structureFeedback.map(
            (feedback: string, index: number) => (
              <ListItem key={index}>
                <ListItemText primary={feedback} />
              </ListItem>
            )
          )}
        </List>
      </CardContent>
    </Card>
  );
};

export default FeedbackPanel;
