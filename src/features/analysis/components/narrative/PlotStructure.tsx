import {
  Box,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import React from 'react';
import { PlotPoint } from '@/features/analysis/components/narrative/types/narrative';

interface PlotStructureProps {
  plotStructure: {
    setup: PlotPoint[];
    risingAction: PlotPoint[];
    climax: PlotPoint[];
    fallingAction: PlotPoint[];
    resolution: PlotPoint[];
  };
  selectedPoint: PlotPoint | null;
  onSelectPoint: (point: PlotPoint) => void;
}

const PlotStructure: React.FC<PlotStructureProps> = ({
  plotStructure,
  selectedPoint,
  onSelectPoint,
}) => {
  const renderPlotPoint = (point: PlotPoint) => (
    <ListItem
      key={point.id}
      onClick={() => onSelectPoint(point)}
      selected={selectedPoint?.id === point.id}
      sx={{ cursor: 'pointer' }}
      data-testid="plot-point"
    >
      <ListItemText
        primary={point.description}
        secondary={
          <Stack direction="row" spacing={1} mt={1}>
            <Typography variant="body2" color="text.secondary">
              Chapter {point.chapter}
            </Typography>
            {point.themes.map(theme => (
              <Chip
                key={theme}
                label={theme}
                size="small"
                variant="outlined"
                color="primary"
              />
            ))}
          </Stack>
        }
      />
    </ListItem>
  );

  return (
    <Box p={2} data-testid="plot-structure">
      <Typography variant="h6" gutterBottom>
        Plot Structure
      </Typography>

      <List>
        {plotStructure.setup.length > 0 && (
          <>
            <Typography variant="subtitle1" color="primary" mt={2}>
              Setup
            </Typography>
            {plotStructure.setup.map(renderPlotPoint)}
            <Divider />
          </>
        )}

        {plotStructure.risingAction.length > 0 && (
          <>
            <Typography variant="subtitle1" color="primary" mt={2}>
              Rising Action
            </Typography>
            {plotStructure.risingAction.map(renderPlotPoint)}
            <Divider />
          </>
        )}

        {plotStructure.climax.length > 0 && (
          <>
            <Typography variant="subtitle1" color="primary" mt={2}>
              Climax
            </Typography>
            {plotStructure.climax.map(renderPlotPoint)}
            <Divider />
          </>
        )}

        {plotStructure.fallingAction.length > 0 && (
          <>
            <Typography variant="subtitle1" color="primary" mt={2}>
              Falling Action
            </Typography>
            {plotStructure.fallingAction.map(renderPlotPoint)}
            <Divider />
          </>
        )}

        {plotStructure.resolution.length > 0 && (
          <>
            <Typography variant="subtitle1" color="primary" mt={2}>
              Resolution
            </Typography>
            {plotStructure.resolution.map(renderPlotPoint)}
          </>
        )}
      </List>
    </Box>
  );
};

export default PlotStructure;
