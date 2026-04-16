import { PlotStructure } from '@/features/analysis/components/PlotStructure';
import { PlotOutline } from '@/features/plot/components/PlotOutline/PlotOutline';
import { PlotTimeline } from '@/features/plot/components/Timeline/PlotTimeline';
import { PlotPoint } from '@/features/plot/types/plot.types';
import { Card, CardContent, Grid, Typography } from '@mui/material';
import React from 'react';
import styles from './PlotOutlinePage.module.scss';

export const PlotOutlinePage: React.FC = () => {
  const [plotPoints, setPlotPoints] = React.useState<PlotPoint[]>([
    {
      id: '1',
      title: 'Opening Scene',
      description: 'Introduce main character and setting',
      chapter: 1,
      type: 'SETUP',
      characters: ['Protagonist'],
      goals: ['Establish setting', 'Introduce character'],
      obstacles: ['Time constraints'],
      outcome: 'Character and world established',
    },
    {
      id: '2',
      title: 'Inciting Incident',
      description: 'Event that sets the story in motion',
      chapter: 2,
      type: 'CONFLICT',
      characters: ['Protagonist', 'Antagonist'],
      goals: ['Create conflict', 'Raise stakes'],
      obstacles: ['Character resistance', 'External forces'],
      outcome: 'Story conflict established',
    },
  ]);

  const handlePlotPointClick = (point: PlotPoint): void => {
    // Handle plot point selection
    console.log('Selected plot point:', point);
  };

  const handlePlotPointAdd = (point: PlotPoint): void => {
    setPlotPoints(prev => [...prev, point]);
  };

  return (
    <div className={styles.plotOutlinePage}>
      <Card>
        <CardContent>
          <Typography variant="h4" gutterBottom>
            Plot Outline
          </Typography>
          <Grid container spacing={3} className={styles.content}>
            <Grid item xs={12} md={4}>
              <div className={styles.plotOutlineSection}>
                <PlotOutline
                  plotPoints={plotPoints}
                  onPlotPointAdd={handlePlotPointAdd}
                  onPlotPointClick={handlePlotPointClick}
                />
              </div>
            </Grid>
            <Grid item xs={12} md={4}>
              <div className={styles.timelineSection}>
                <PlotTimeline plotPoints={plotPoints} onPointClick={handlePlotPointClick} />
              </div>
            </Grid>
            <Grid item xs={12} md={4}>
              <div className={styles.structureSection}>
                <PlotStructure />
              </div>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </div>
  );
};

export default PlotOutlinePage;
