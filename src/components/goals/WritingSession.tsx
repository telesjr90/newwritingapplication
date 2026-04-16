import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
} from '@mui/material';
import React, { useCallback, useEffect, useState } from 'react';
import { useMetrics } from '@/components/goals/hooks/useMetrics';

export const WritingSession: React.FC = () => {
  const { metrics, updateWordCount, updateWritingTime } = useMetrics();
  const [isActive, setIsActive] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  const [startWordCount, setStartWordCount] = useState(0);
  const [currentWordCount, setCurrentWordCount] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isActive) {
      interval = setInterval(() => {
        setSessionTime(prev => {
          const newTime = prev + 1;
          updateWritingTime(metrics.writingTime.current + 1);
          return newTime;
        });
      }, 60000); // Update every minute
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isActive, metrics.writingTime.current, updateWritingTime]);

  const handleStartSession = useCallback(() => {
    setIsActive(true);
    setStartWordCount(currentWordCount);
  }, [currentWordCount]);

  const handleEndSession = useCallback(() => {
    setIsActive(false);
    const wordsDelta = currentWordCount - startWordCount;
    if (wordsDelta > 0) {
      updateWordCount(metrics.dailyWordCount.current + wordsDelta);
    }
  }, [
    currentWordCount,
    metrics.dailyWordCount.current,
    startWordCount,
    updateWordCount,
  ]);

  const handleWordCountChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newCount = parseInt(event.target.value, 10) || 0;
      setCurrentWordCount(newCount);
      if (!isActive) {
        setStartWordCount(newCount);
      }
    },
    [isActive]
  );

  return (
    <Card>
      <CardHeader title="Writing Session" />
      <CardContent>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Current Word Count
              </Typography>
              <input
                type="number"
                value={currentWordCount}
                onChange={handleWordCountChange}
                min="0"
                style={{
                  width: '100%',
                  padding: '8px',
                  marginBottom: '16px',
                  fontSize: '16px',
                }}
              />
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Session Statistics
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Time: {sessionTime} minutes
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Words Written:{' '}
                {isActive ? currentWordCount - startWordCount : 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Words per Minute:{' '}
                {sessionTime > 0
                  ? ((currentWordCount - startWordCount) / sessionTime).toFixed(
                      1
                    )
                  : '0.0'}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleStartSession}
                disabled={isActive}
              >
                Start Session
              </Button>
              <Button
                variant="contained"
                color="secondary"
                onClick={handleEndSession}
                disabled={!isActive}
              >
                End Session
              </Button>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};
