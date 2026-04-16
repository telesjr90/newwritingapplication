import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import NotificationsIcon from '@mui/icons-material/Notifications';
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
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import React, { useState } from 'react';

interface Reminder {
  id: string;
  time: Date;
  days: string[];
  enabled: boolean;
  message: string;
}

const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const WritingReminders: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>([
    {
      id: '1',
      time: new Date(2024, 0, 1, 9, 0), // 9:00 AM
      days: ['Monday', 'Wednesday', 'Friday'],
      enabled: true,
      message: 'Time for your morning writing session!',
    },
    {
      id: '2',
      time: new Date(2024, 0, 1, 20, 0), // 8:00 PM
      days: ['Tuesday', 'Thursday'],
      enabled: true,
      message: 'Evening writing session reminder',
    },
  ]);

  const [newReminder, setNewReminder] = useState<Reminder>({
    id: '',
    time: new Date(),
    days: [],
    enabled: true,
    message: '',
  });

  const handleTimeChange = (reminderId: string, newTime: Date | null) => {
    if (!newTime) {return;}

    if (reminderId === 'new') {
      setNewReminder(prev => ({ ...prev, time: newTime }));
    } else {
      setReminders(prev =>
        prev.map(reminder =>
          reminder.id === reminderId ? { ...reminder, time: newTime } : reminder
        )
      );
    }
  };

  const handleDaysChange = (reminderId: string, event: any) => {
    const selectedDays = event.target.value;

    if (reminderId === 'new') {
      setNewReminder(prev => ({ ...prev, days: selectedDays }));
    } else {
      setReminders(prev =>
        prev.map(reminder =>
          reminder.id === reminderId
            ? { ...reminder, days: selectedDays }
            : reminder
        )
      );
    }
  };

  const handleMessageChange = (
    reminderId: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (reminderId === 'new') {
      setNewReminder(prev => ({ ...prev, message: event.target.value }));
    } else {
      setReminders(prev =>
        prev.map(reminder =>
          reminder.id === reminderId
            ? { ...reminder, message: event.target.value }
            : reminder
        )
      );
    }
  };

  const handleToggleReminder = (reminderId: string) => {
    setReminders(prev =>
      prev.map(reminder =>
        reminder.id === reminderId
          ? { ...reminder, enabled: !reminder.enabled }
          : reminder
      )
    );
  };

  const handleDeleteReminder = (reminderId: string) => {
    setReminders(prev => prev.filter(reminder => reminder.id !== reminderId));
  };

  const handleAddReminder = (event: React.FormEvent) => {
    event.preventDefault();
    if (newReminder.days.length > 0 && newReminder.message.trim()) {
      const reminder: Reminder = {
        ...newReminder,
        id: Date.now().toString(),
      };
      setReminders(prev => [...prev, reminder]);
      setNewReminder({
        id: '',
        time: new Date(),
        days: [],
        enabled: true,
        message: '',
      });
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Card>
        <CardHeader
          title="Writing Reminders"
          action={
            <IconButton color="primary">
              <NotificationsIcon />
            </IconButton>
          }
        />
        <CardContent>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <List>
                {reminders.map(reminder => (
                  <ListItem
                    key={reminder.id}
                    sx={{
                      opacity: reminder.enabled ? 1 : 0.5,
                      transition: 'opacity 0.2s',
                    }}
                  >
                    <ListItemIcon>
                      <Checkbox
                        edge="start"
                        checked={reminder.enabled}
                        onChange={() => handleToggleReminder(reminder.id)}
                      />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                          <Typography variant="subtitle1">
                            {reminder.message}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                            <TimePicker
                              value={reminder.time}
                              onChange={newTime =>
                                handleTimeChange(reminder.id, newTime)
                              }
                              sx={{ width: 150 }}
                            />
                            <Select
                              multiple
                              value={reminder.days}
                              onChange={e => handleDaysChange(reminder.id, e)}
                              size="small"
                              sx={{ minWidth: 200 }}
                              renderValue={selected =>
                                (selected as string[]).join(', ')
                              }
                            >
                              {DAYS_OF_WEEK.map(day => (
                                <MenuItem key={day} value={day}>
                                  {day}
                                </MenuItem>
                              ))}
                            </Select>
                          </Box>
                        </Box>
                      }
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        edge="end"
                        aria-label="delete"
                        onClick={() => handleDeleteReminder(reminder.id)}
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
                onSubmit={handleAddReminder}
                sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
              >
                <Typography variant="subtitle1">Add New Reminder</Typography>
                <TextField
                  fullWidth
                  value={newReminder.message}
                  onChange={e => handleMessageChange('new', e)}
                  placeholder="Reminder message"
                  variant="outlined"
                  size="small"
                />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TimePicker
                    value={newReminder.time}
                    onChange={newTime => handleTimeChange('new', newTime)}
                    sx={{ width: 150 }}
                  />
                  <Select
                    multiple
                    value={newReminder.days}
                    onChange={e => handleDaysChange('new', e)}
                    size="small"
                    sx={{ flexGrow: 1 }}
                    renderValue={selected => (selected as string[]).join(', ')}
                    displayEmpty
                    placeholder="Select days"
                  >
                    {DAYS_OF_WEEK.map(day => (
                      <MenuItem key={day} value={day}>
                        {day}
                      </MenuItem>
                    ))}
                  </Select>
                </Box>
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                  disabled={
                    !newReminder.days.length || !newReminder.message.trim()
                  }
                  startIcon={<AddIcon />}
                >
                  Add Reminder
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                Set up reminders to maintain a consistent writing schedule.
                Reminders will help you build a regular writing habit.
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </LocalizationProvider>
  );
};
