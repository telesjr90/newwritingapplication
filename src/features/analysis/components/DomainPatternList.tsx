import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import { Box, List, ListItem, ListItemIcon, ListItemText, Typography } from '@mui/material';
import React from 'react';

interface Pattern {
  id: string;
  name: string;
  description: string;
  remediation?: string;
}

interface DomainPatternListProps {
  positivePatterns: Pattern[];
  negativePatterns: Pattern[];
  className?: string;
}

export const DomainPatternList: React.FC<DomainPatternListProps> = ({
  positivePatterns,
  negativePatterns,
  className,
}) => {
  return (
    <Box className={className}>
      <Typography variant="h6" gutterBottom>
        Positive Patterns
      </Typography>
      <List>
        {positivePatterns.map((pattern) => (
          <ListItem key={pattern.id}>
            <ListItemIcon>
              <CheckCircleIcon color="success" />
            </ListItemIcon>
            <ListItemText
              primary={pattern.name}
              secondary={pattern.description}
            />
          </ListItem>
        ))}
      </List>

      <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
        Areas for Improvement
      </Typography>
      <List>
        {negativePatterns.map((pattern) => (
          <ListItem key={pattern.id}>
            <ListItemIcon>
              <WarningIcon color="warning" />
            </ListItemIcon>
            <ListItemText
              primary={pattern.name}
              secondary={
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    {pattern.description}
                  </Typography>
                  {pattern.remediation && (
                    <Typography
                      variant="body2"
                      color="info.main"
                      sx={{ mt: 1 }}
                    >
                      Suggestion: {pattern.remediation}
                    </Typography>
                  )}
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
};
