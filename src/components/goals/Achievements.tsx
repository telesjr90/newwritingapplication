import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  LinearProgress,
  Typography,
} from '@mui/material';
import React from 'react';
import { useMetrics } from '@/components/goals/hooks/useMetrics';

interface Achievement {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  icon: React.ReactNode;
  color: string;
}

export const Achievements: React.FC = () => {
  const { metrics } = useMetrics();

  const achievements: Achievement[] = [
    {
      id: 'daily-streak',
      title: 'Daily Streak',
      description: 'Write every day for a week',
      progress: 5,
      target: 7,
      icon: <EmojiEventsIcon sx={{ color: '#FFD700' }} />,
      color: '#FFD700',
    },
    {
      id: 'word-count',
      title: 'Word Count Master',
      description: 'Write 10,000 words in total',
      progress: metrics.dailyWordCount.current,
      target: 10000,
      icon: <EmojiEventsIcon sx={{ color: '#C0C0C0' }} />,
      color: '#C0C0C0',
    },
    {
      id: 'time-invested',
      title: 'Time Invested',
      description: 'Spend 10 hours writing',
      progress: metrics.writingTime.current,
      target: 600, // 10 hours in minutes
      icon: <EmojiEventsIcon sx={{ color: '#CD7F32' }} />,
      color: '#CD7F32',
    },
    {
      id: 'goals-completed',
      title: 'Goal Achiever',
      description: 'Complete all weekly goals',
      progress: metrics.weeklyGoals.completed,
      target: metrics.weeklyGoals.total,
      icon: <EmojiEventsIcon sx={{ color: '#4CAF50' }} />,
      color: '#4CAF50',
    },
  ];

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  return (
    <Card>
      <CardHeader title="Achievements" />
      <CardContent>
        <Grid container spacing={3}>
          {achievements.map(achievement => (
            <Grid item xs={12} key={achievement.id}>
              <Box sx={{ mb: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    mb: 1,
                  }}
                >
                  {achievement.icon}
                  <Typography variant="subtitle1">
                    {achievement.title}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {achievement.description}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Box sx={{ flexGrow: 1, mr: 1 }}>
                    <LinearProgress
                      variant="determinate"
                      value={calculateProgress(
                        achievement.progress,
                        achievement.target
                      )}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: `${achievement.color}33`,
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: achievement.color,
                        },
                      }}
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {achievement.progress} / {achievement.target}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          ))}

          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">
              Keep writing to unlock more achievements! Achievements help track
              your progress and celebrate your writing milestones.
            </Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};
