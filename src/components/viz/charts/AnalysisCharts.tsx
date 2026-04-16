import React, { useState } from 'react';
import { Box, Grid, Typography, Paper, Divider } from '@mui/material';
import { styled } from '@mui/material/styles';
import { DomainChart } from '@/components/viz/charts/DomainChart';
import { DramaticaAnalysis, DramaticaElement } from '@/components/viz/charts/types/dramatica';

interface AnalysisChartsProps {
  analysis: DramaticaAnalysis;
  onElementClick?: (element: DramaticaElement) => void;
}

const OverviewContainer = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  marginBottom: theme.spacing(3),
  backgroundColor: theme.palette.background.paper,
  boxShadow: theme.shadows[2]
}));

const OverviewItem = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  '&:last-child': {
    marginBottom: 0
  }
}));

const StyledDivider = styled(Divider)(({ theme }) => ({
  margin: theme.spacing(2, 0)
}));

export const AnalysisCharts: React.FC<AnalysisChartsProps> = ({
  analysis,
  onElementClick
}) => {
  const [selectedElement, setSelectedElement] = useState<DramaticaElement | null>(
    null
  );

  const handleElementClick = (element: DramaticaElement) => {
    setSelectedElement(element);
    onElementClick?.(element);
  };

  return (
    <Box>
      <OverviewContainer>
        <Typography variant="h5" gutterBottom>
          Story Analysis Overview
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <OverviewItem>
              <Typography variant="subtitle1" color="textSecondary">
                Main Throughline
              </Typography>
              <Typography variant="body1">{analysis.overall.throughline}</Typography>
            </OverviewItem>
            <OverviewItem>
              <Typography variant="subtitle1" color="textSecondary">
                Theme
              </Typography>
              <Typography variant="body1">{analysis.overall.theme}</Typography>
            </OverviewItem>
          </Grid>
          <Grid item xs={12} md={6}>
            <OverviewItem>
              <Typography variant="subtitle1" color="textSecondary">
                Central Conflict
              </Typography>
              <Typography variant="body1">{analysis.overall.conflict}</Typography>
            </OverviewItem>
            <OverviewItem>
              <Typography variant="subtitle1" color="textSecondary">
                Resolution
              </Typography>
              <Typography variant="body1">{analysis.overall.resolution}</Typography>
            </OverviewItem>
          </Grid>
        </Grid>
        {selectedElement && (
          <>
            <StyledDivider />
            <Typography variant="h6" gutterBottom>
              Selected Element: {selectedElement.name}
            </Typography>
            <Typography variant="body1" paragraph>
              {selectedElement.description}
            </Typography>
            <Grid container spacing={2}>
              {Object.entries(selectedElement.attributes).map(([key, value]) => (
                <Grid item xs={12} sm={6} md={4} key={key}>
                  <Typography variant="subtitle2" color="textSecondary">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </Typography>
                  <Typography variant="body2">{value}</Typography>
                </Grid>
              ))}
            </Grid>
          </>
        )}
      </OverviewContainer>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <DomainChart
            domain={analysis.domains.mind}
            type="mind"
            onElementClick={handleElementClick}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DomainChart
            domain={analysis.domains.universe}
            type="universe"
            onElementClick={handleElementClick}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DomainChart
            domain={analysis.domains.physics}
            type="physics"
            onElementClick={handleElementClick}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DomainChart
            domain={analysis.domains.psychology}
            type="psychology"
            onElementClick={handleElementClick}
          />
        </Grid>
      </Grid>
    </Box>
  );
}; 
