import {
  Box,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import React from 'react';
import { Conflict } from '@/features/analysis/components/narrative/types/narrative';

interface ConflictAnalysisProps {
  conflicts: Conflict[];
  intensity: { conflictId: string; intensity: number }[];
  selectedConflict: Conflict | null;
  onSelectConflict: (conflict: Conflict) => void;
}

const ConflictAnalysis: React.FC<ConflictAnalysisProps> = ({
  conflicts,
  intensity,
  selectedConflict,
  onSelectConflict,
}) => {
  return (
    <Box p={2} data-testid="conflict-analysis">
      <Typography variant="h6" gutterBottom>
        Conflicts
      </Typography>

      <List>
        {conflicts.map(conflict => {
          const conflictIntensity =
            intensity.find(i => i.conflictId === conflict.id)?.intensity || 0;
          const intensityPercent = Math.round(conflictIntensity * 100);

          return (
            <ListItem key={conflict.id} disablePadding>
              <ListItemButton
                selected={selectedConflict?.id === conflict.id}
                onClick={() => onSelectConflict(conflict)}
                sx={{
                  flexDirection: 'column',
                  alignItems: 'stretch',
                }}
                data-testid="conflict"
              >
                <ListItemText
                  primary={
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Typography variant="subtitle1">
                        {conflict.description}
                      </Typography>
                      <Chip
                        label={conflict.type}
                        size="small"
                        color={
                          conflict.type === 'external' ? 'primary' : 'secondary'
                        }
                      />
                    </Box>
                  }
                  secondary={
                    <Box mt={1}>
                      <Stack direction="row" spacing={1} mb={1}>
                        {conflict.parties.map(party => (
                          <Chip
                            key={party}
                            label={party}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Stack>
                      <Box display="flex" alignItems="center" gap={2}>
                        <LinearProgress
                          variant="determinate"
                          value={intensityPercent}
                          sx={{ flexGrow: 1 }}
                          data-testid="conflict-intensity"
                          aria-valuenow={intensityPercent}
                        />
                        <Typography variant="body2" color="text.secondary">
                          {intensityPercent}%
                        </Typography>
                      </Box>
                    </Box>
                  }
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
};

export default ConflictAnalysis;
