import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemSecondaryAction,
  ListItemText,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';
import { useMetrics } from '@/components/goals/hooks/useMetrics';

interface Goal {
  id: string;
  text: string;
  completed: boolean;
}

export const WeeklyGoals: React.FC = () => {
  const { metrics, completeWeeklyGoal } = useMetrics();
  const [goals, setGoals] = useState<Goal[]>([
    {
      id: '1',
      text: 'Write for at least 30 minutes each day',
      completed: false,
    },
    { id: '2', text: 'Complete one chapter', completed: false },
    { id: '3', text: 'Review and edit previous work', completed: false },
    { id: '4', text: 'Outline next chapter', completed: false },
    { id: '5', text: 'Research character background', completed: false },
  ]);
  const [newGoalText, setNewGoalText] = useState('');

  const handleToggleGoal = (goalId: string) => {
    setGoals(prevGoals => {
      const updatedGoals = prevGoals.map(goal =>
        goal.id === goalId ? { ...goal, completed: !goal.completed } : goal
      );

      // Count newly completed goals
      const previouslyCompleted = prevGoals.filter(g => g.completed).length;
      const nowCompleted = updatedGoals.filter(g => g.completed).length;

      if (nowCompleted > previouslyCompleted) {
        completeWeeklyGoal();
      }

      return updatedGoals;
    });
  };

  const handleDeleteGoal = (goalId: string) => {
    setGoals(prevGoals => prevGoals.filter(goal => goal.id !== goalId));
  };

  const handleAddGoal = (event: React.FormEvent) => {
    event.preventDefault();
    if (newGoalText.trim()) {
      const newGoal: Goal = {
        id: Date.now().toString(),
        text: newGoalText.trim(),
        completed: false,
      };
      setGoals(prevGoals => [...prevGoals, newGoal]);
      setNewGoalText('');
    }
  };

  return (
    <Card>
      <CardHeader
        title="Weekly Goals"
        subheader={`${metrics.weeklyGoals.completed} of ${metrics.weeklyGoals.total} goals completed`}
      />
      <CardContent>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <List>
              {goals.map(goal => (
                <ListItem
                  key={goal.id}
                  dense
                  sx={{
                    textDecoration: goal.completed ? 'line-through' : 'none',
                    color: goal.completed ? 'text.secondary' : 'text.primary',
                  }}
                >
                  <ListItemIcon>
                    <Checkbox
                      edge="start"
                      checked={goal.completed}
                      onChange={() => handleToggleGoal(goal.id)}
                      inputProps={{ 'aria-labelledby': goal.id }}
                    />
                  </ListItemIcon>
                  <ListItemText id={goal.id} primary={goal.text} />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => handleDeleteGoal(goal.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </Grid>

          <Grid item xs={12}>
            <Box
              component="form"
              onSubmit={handleAddGoal}
              sx={{ display: 'flex', gap: 2 }}
            >
              <TextField
                fullWidth
                size="small"
                value={newGoalText}
                onChange={e => setNewGoalText(e.target.value)}
                placeholder="Add a new goal"
                variant="outlined"
              />
              <Button
                variant="contained"
                color="primary"
                type="submit"
                disabled={!newGoalText.trim()}
                startIcon={<AddIcon />}
              >
                Add
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">
              Complete your weekly goals to track your writing progress. Goals
              help maintain consistency and motivation in your writing practice.
            </Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};
