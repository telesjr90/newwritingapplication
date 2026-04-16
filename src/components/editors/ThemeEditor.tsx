import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import {
  Box,
  Button,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Slider,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Theme,
  ThemeProgressionPoint,
  ThemeRelation,
} from '@/components/editors/types/throughline';

interface ThemeEditorProps {
  theme?: Theme;
  availableThemes: Theme[];
  onSave: (theme: Theme) => void;
  onCancel: () => void;
}

export const ThemeEditor: React.FC<ThemeEditorProps> = ({
  theme,
  availableThemes,
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Theme>(
    theme || {
      id: uuidv4(),
      name: '',
      description: '',
      strength: 0.5,
      occurrences: [],
      relatedThemes: [],
      development: {
        progression: [],
        impact: 0,
      },
    }
  );

  const [newRelation, setNewRelation] = useState<Partial<ThemeRelation>>({
    type: 'supports',
    strength: 0.5,
  });

  const [newProgression, setNewProgression] = useState<
    Partial<ThemeProgressionPoint>
  >({
    value: 0.5,
    description: '',
  });

  const handleAddRelation = () => {
    if (newRelation.targetThemeId) {
      const relation: ThemeRelation = {
        targetThemeId: newRelation.targetThemeId,
        type: newRelation.type as 'supports' | 'conflicts' | 'parallels',
        strength: newRelation.strength || 0.5,
      };

      setFormData(prev => ({
        ...prev,
        relatedThemes: [...prev.relatedThemes, relation],
      }));

      setNewRelation({
        type: 'supports',
        strength: 0.5,
      });
    }
  };

  const handleRemoveRelation = (targetThemeId: string) => {
    setFormData(prev => ({
      ...prev,
      relatedThemes: prev.relatedThemes.filter(
        r => r.targetThemeId !== targetThemeId
      ),
    }));
  };

  const handleAddProgression = () => {
    if (newProgression.description) {
      const progression: ThemeProgressionPoint = {
        storyPointId: uuidv4(), // This should ideally come from a selected story point
        value: newProgression.value || 0.5,
        description: newProgression.description,
      };

      setFormData(prev => ({
        ...prev,
        development: {
          ...prev.development,
          progression: [...prev.development.progression, progression],
        },
      }));

      setNewProgression({
        value: 0.5,
        description: '',
      });
    }
  };

  const handleRemoveProgression = (index: number) => {
    setFormData(prev => ({
      ...prev,
      development: {
        ...prev.development,
        progression: prev.development.progression.filter((_, i) => i !== index),
      },
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Name"
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Description"
            value={formData.description}
            onChange={e =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
        </Grid>

        <Grid item xs={12}>
          <Typography gutterBottom>Theme Strength</Typography>
          <Slider
            value={formData.strength}
            onChange={(_, value) =>
              setFormData({ ...formData, strength: value as number })
            }
            min={0}
            max={1}
            step={0.1}
            valueLabelDisplay="auto"
          />
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Related Themes
            </Typography>
            <List>
              {formData.relatedThemes.map(relation => {
                const relatedTheme = availableThemes.find(
                  t => t.id === relation.targetThemeId
                );
                return (
                  <ListItem key={relation.targetThemeId}>
                    <ListItemText
                      primary={relatedTheme?.name || 'Unknown Theme'}
                      secondary={`${relation.type} (${Math.round(
                        relation.strength * 100
                      )}%)`}
                    />
                    <ListItemSecondaryAction>
                      <IconButton
                        edge="end"
                        onClick={() =>
                          handleRemoveRelation(relation.targetThemeId)
                        }
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                );
              })}
            </List>

            <Box
              sx={{ mt: 2, display: 'flex', gap: 2, alignItems: 'flex-start' }}
            >
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>Theme</InputLabel>
                <Select
                  value={newRelation.targetThemeId || ''}
                  onChange={e =>
                    setNewRelation({
                      ...newRelation,
                      targetThemeId: e.target.value as string,
                    })
                  }
                >
                  {availableThemes
                    .filter(t => t.id !== formData.id)
                    .map(theme => (
                      <MenuItem key={theme.id} value={theme.id}>
                        {theme.name}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Relationship</InputLabel>
                <Select
                  value={newRelation.type || 'supports'}
                  onChange={e =>
                    setNewRelation({
                      ...newRelation,
                      type: e.target.value as ThemeRelation['type'],
                    })
                  }
                >
                  <MenuItem value="supports">Supports</MenuItem>
                  <MenuItem value="conflicts">Conflicts</MenuItem>
                  <MenuItem value="parallels">Parallels</MenuItem>
                </Select>
              </FormControl>

              <Box sx={{ width: 150 }}>
                <Typography variant="caption">Strength</Typography>
                <Slider
                  value={newRelation.strength || 0.5}
                  onChange={(_, value) =>
                    setNewRelation({
                      ...newRelation,
                      strength: value as number,
                    })
                  }
                  min={0}
                  max={1}
                  step={0.1}
                />
              </Box>

              <Button
                variant="contained"
                onClick={handleAddRelation}
                disabled={!newRelation.targetThemeId}
                startIcon={<AddIcon />}
              >
                Add
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Theme Development
            </Typography>
            <List>
              {formData.development.progression.map((point, index) => (
                <ListItem key={point.storyPointId}>
                  <ListItemText
                    primary={point.description}
                    secondary={`Impact: ${Math.round(point.value * 100)}%`}
                  />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      onClick={() => handleRemoveProgression(index)}
                      color="error"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>

            <Box
              sx={{ mt: 2, display: 'flex', gap: 2, alignItems: 'flex-start' }}
            >
              <TextField
                sx={{ flexGrow: 1 }}
                label="Development Description"
                value={newProgression.description}
                onChange={e =>
                  setNewProgression({
                    ...newProgression,
                    description: e.target.value,
                  })
                }
              />

              <Box sx={{ width: 150 }}>
                <Typography variant="caption">Impact</Typography>
                <Slider
                  value={newProgression.value || 0.5}
                  onChange={(_, value) =>
                    setNewProgression({
                      ...newProgression,
                      value: value as number,
                    })
                  }
                  min={0}
                  max={1}
                  step={0.1}
                />
              </Box>

              <Button
                variant="contained"
                onClick={handleAddProgression}
                disabled={!newProgression.description}
                startIcon={<AddIcon />}
              >
                Add
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button variant="outlined" onClick={onCancel}>
              Cancel
            </Button>
            <Button variant="contained" type="submit">
              {theme ? 'Update' : 'Create'} Theme
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
