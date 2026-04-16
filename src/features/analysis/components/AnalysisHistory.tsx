import { Restore as RestoreIcon } from '@mui/icons-material';
import {
  Card, Divider,
  IconButton, List,
  ListItem,
  ListItemText,
  Tooltip, Typography
} from '@mui/material';
import { format } from 'date-fns';
import React from 'react';
import { AnalysisResult } from '@/features/analysis/components/types/analysis';

interface AnalysisHistoryProps {
  history: Array<{
    timestamp: Date;
    result: AnalysisResult;
  }>;
  onRestoreVersion?: (result: AnalysisResult) => void;
}

export const AnalysisHistory: React.FC<AnalysisHistoryProps> = ({
  history = [],
  onRestoreVersion,
}) => {
  const renderHistoryItem = (timestamp: Date, result: AnalysisResult, index: number) => {
    const characterCount = result?.characters?.length ?? 0;
    const themeCount = result?.themes?.length ?? 0;
    const readabilityScore = result?.style?.readability?.score ?? 0;

    return (
      <ListItem
        key={`${timestamp.getTime()}-${index}`}
        secondaryAction={
          onRestoreVersion && (
            <Tooltip title="Restore this version">
              <IconButton
                edge="end"
                aria-label="restore"
                onClick={() => onRestoreVersion(result)}
              >
                <RestoreIcon />
              </IconButton>
            </Tooltip>
          )
        }
      >
        <ListItemText
          primary={format(timestamp, 'PPpp')}
          secondary={
            <>
              <Typography component="div" variant="body2" color="text.secondary">
                Characters: {characterCount}
              </Typography>
              <Typography component="div" variant="body2" color="text.secondary">
                Themes: {themeCount}
              </Typography>
              <Typography component="div" variant="body2" color="text.secondary">
                Readability: {readabilityScore.toFixed(1)}
              </Typography>
            </>
          }
          secondaryTypographyProps={{
            component: 'div'
          }}
        />
      </ListItem>
    );
  };

  if (!Array.isArray(history)) {
    return (
      <Card sx={{ p: 2, m: 2 }}>
        <Typography color="error" sx={{ p: 2 }}>
          Invalid history data
        </Typography>
      </Card>
    );
  }

  return (
    <Card sx={{ p: 2, m: 2 }}>
      <Typography variant="h6" gutterBottom>
        Analysis History
      </Typography>
      {history.length === 0 ? (
        <Typography color="text.secondary" sx={{ p: 2 }}>
          No historical data available
        </Typography>
      ) : (
        <List>
          {history.map(({ timestamp, result }, index) => (
            <React.Fragment key={`history-item-${timestamp.getTime()}-${index}`}>
              {index > 0 && <Divider />}
              {timestamp && result && renderHistoryItem(timestamp, result, index)}
            </React.Fragment>
          ))}
        </List>
      )}
    </Card>
  );
};
