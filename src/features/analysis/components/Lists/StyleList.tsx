import {
    Box,
    LinearProgress,
    List,
    ListItem,
    ListItemText,
    Paper,
    Tooltip,
    Typography,
} from '@mui/material';
import React from 'react';
import { StyleMetric } from '@/features/analysis/components/Lists/types/analysis';
import styles from 'StyleList.module.scss';

interface StyleListProps {
  metrics: StyleMetric[];
}

export const StyleList: React.FC<StyleListProps> = ({ metrics }) => {
  if (!metrics.length) {
    return (
      <Paper className={styles.container}>
        <Typography variant="body2" color="text.secondary" align="center">
          No style metrics available
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper className={styles.container}>
      <Typography variant="h6" component="h2" className={styles.title}>
        Style Analysis
      </Typography>
      <List className={styles.list}>
        {metrics.map((metric, index) => (
          <ListItem key={index} className={styles.listItem}>
            <Box className={styles.metricInfo}>
              <ListItemText
                primary={metric.category}
                secondary={
                  <Box className={styles.metricDetails}>
                    <Box className={styles.progressContainer}>
                      <Tooltip
                        title={`Value: ${metric.value}, Benchmark: ${metric.benchmark}`}
                        arrow
                      >
                        <LinearProgress
                          variant="determinate"
                          value={(metric.value / metric.benchmark) * 100}
                          className={styles.progress}
                        />
                      </Tooltip>
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {metric.value.toFixed(1)} / {metric.benchmark.toFixed(1)}
                    </Typography>
                  </Box>
                }
              />
              {metric.details.length > 0 && (
                <Box className={styles.details}>
                  {metric.details.map((detail, idx) => (
                    <Typography
                      key={idx}
                      variant="body2"
                      color="text.secondary"
                      className={styles.detail}
                    >
                      • {detail}
                    </Typography>
                  ))}
                </Box>
              )}
            </Box>
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};
