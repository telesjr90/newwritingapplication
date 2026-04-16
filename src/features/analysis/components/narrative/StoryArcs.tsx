import {
  Box,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material';
import React from 'react';
import { StoryArc } from '@/features/analysis/components/narrative/types/narrative';

interface StoryArcsProps {
  arcs: StoryArc[];
  progress: { arcId: string; progress: number }[];
  selectedArc: StoryArc | null;
  onSelectArc: (arc: StoryArc) => void;
}

const StoryArcs: React.FC<StoryArcsProps> = ({
  arcs,
  progress,
  selectedArc,
  onSelectArc,
}) => {
  return (
    <Box p={2} data-testid="story-arcs">
      <Typography variant="h6" gutterBottom>
        Story Arcs
      </Typography>

      <List>
        {arcs.map(arc => {
          const arcProgress =
            progress.find(p => p.arcId === arc.id)?.progress || 0;
          const progressPercent = Math.round(arcProgress * 100);

          return (
            <ListItem key={arc.id} disablePadding>
              <ListItemButton
                selected={selectedArc?.id === arc.id}
                onClick={() => onSelectArc(arc)}
                sx={{
                  flexDirection: 'column',
                  alignItems: 'stretch',
                }}
                data-testid="story-arc"
              >
                <ListItemText
                  primary={
                    <Box
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Typography variant="subtitle1">{arc.name}</Typography>
                      <Chip
                        label={arc.type}
                        size="small"
                        color={arc.type === 'main' ? 'primary' : 'secondary'}
                      />
                    </Box>
                  }
                  secondary={
                    <Box mt={1}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Resolution: {arc.resolution.description}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={2}>
                        <LinearProgress
                          variant="determinate"
                          value={progressPercent}
                          sx={{ flexGrow: 1 }}
                          data-testid="story-arc-progress"
                          aria-valuenow={progressPercent}
                        />
                        <Typography variant="body2" color="text.secondary">
                          {progressPercent}%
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

export default StoryArcs;
