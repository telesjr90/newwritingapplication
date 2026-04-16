import { Card, Grid, Typography } from '@mui/material';
import React from 'react';
import { useNarrativeAnalysis } from '@/features/analysis/components/narrative/hooks/useNarrativeAnalysis';
import { NarrativeAnalysisResult } from '@/features/analysis/components/narrative/types/narrative';
import ConflictAnalysis from '@/features/analysis/components/narrative/ConflictAnalysis';
import PacingMetrics from '@/features/analysis/components/narrative/PacingMetrics';
import PlotStructure from '@/features/analysis/components/narrative/PlotStructure';
import StoryArcs from '@/features/analysis/components/narrative/StoryArcs';

interface NarrativeAnalysisProps {
  data: NarrativeAnalysisResult;
}

export const NarrativeAnalysis: React.FC<NarrativeAnalysisProps> = ({
  data,
}) => {
  const {
    selectedPlotPoint,
    setSelectedPlotPoint,
    selectedArc,
    setSelectedArc,
    selectedConflict,
    setSelectedConflict,
    plotStructure,
    arcProgress,
    conflictIntensity,
    pacingMetrics,
  } = useNarrativeAnalysis(data);

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" gutterBottom>
          Narrative Analysis
        </Typography>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <PlotStructure
            plotStructure={plotStructure}
            selectedPoint={selectedPlotPoint}
            onSelectPoint={setSelectedPlotPoint}
          />
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <StoryArcs
            arcs={data.storyArcs}
            progress={arcProgress}
            selectedArc={selectedArc}
            onSelectArc={setSelectedArc}
          />
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <ConflictAnalysis
            conflicts={data.conflicts}
            intensity={conflictIntensity}
            selectedConflict={selectedConflict}
            onSelectConflict={setSelectedConflict}
          />
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <PacingMetrics metrics={pacingMetrics} pacing={data.metrics.pacing} />
        </Card>
      </Grid>
    </Grid>
  );
};
