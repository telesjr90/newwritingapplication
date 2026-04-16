import RefreshIcon from '@mui/icons-material/Refresh';
import { Box, IconButton, Typography } from '@mui/material';
import React from 'react';
import { Progress } from '@/design-system/Progress';
import { AnalysisHeaderProps, AnalysisStatus } from '@/features/analysis/components/Header/types/analysis';
import styles from 'AnalysisHeader.module.scss';

export const AnalysisHeader: React.FC<AnalysisHeaderProps> = ({
  title,
  onRefresh,
  progress
}) => {
  const isAnalyzing = progress.status === AnalysisStatus.ANALYZING;
  const progressValue = progress.progress || 0;
  const stageText = progress.stage ? ` - ${progress.stage.charAt(0).toUpperCase() + progress.stage.slice(1)} Analysis` : '';

  return (
    <Box className={styles.header}>
      <Box className={styles.titleContainer}>
        <Typography variant="h5" component="h1" className={styles.title}>
          {title}{isAnalyzing ? stageText : ''}
        </Typography>
        <IconButton
          onClick={onRefresh}
          disabled={isAnalyzing}
          className={styles.refreshButton}
          size="large"
          color="primary"
        >
          <RefreshIcon />
        </IconButton>
      </Box>

      {isAnalyzing && (
        <Box className={styles.progressContainer}>
          <Progress
            value={progressValue}
            max={100}
            className={styles.progress}
          />
          <Typography variant="caption" className={styles.progressText}>
            {progress.message || `Analyzing${stageText}... ${Math.round(progressValue)}%`}
          </Typography>
        </Box>
      )}
    </Box>
  );
};
