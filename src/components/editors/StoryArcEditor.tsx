import {
  Add as AddIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Chip,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Slider,
  TextField,
  Typography,
} from '@mui/material';
import React, { useCallback, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  ArcType,
  ConflictReference,
  ConflictType,
  EmotionCategory,
  EmotionalTone,
  NarrativeArc,
  StoryPoint,
  Theme,
  ThemeReference,
} from '@/components/editors/types/throughline';

interface StoryArcEditorProps {
  arc?: NarrativeArc;
  availableThemes: Theme[];
  availableCharacters: Array<{ id: string; name: string }>;
  onSave: (arc: NarrativeArc) => void;
  onCancel: () => void;
}

export const StoryArcEditor: React.FC<StoryArcEditorProps> = ({
  arc,
  availableThemes,
  availableCharacters,
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState<NarrativeArc>(
    arc || {
      id: uuidv4(),
      title: '',
      description: '',
      type: ArcType.MainPlot,
      storyPoints: [],
      characters: [],
      themes: [],
      conflicts: [],
      emotionalProgression: [],
      subplots: [],
    }
  );

  const [newPoint, setNewPoint] = useState<Partial<StoryPoint>>({
    title: '',
    description: '',
    type: 'scene',
    characters: [],
    themes: [],
    conflicts: [],
  });

  const handleEmotionChange = useCallback((emotion: Partial<EmotionalTone>) => {
    setNewPoint(prev => ({
      ...prev,
      emotionalTone: {
        ...(prev.emotionalTone || {
          primary: {
            name: 'Neutral',
            category: EmotionCategory.Joy,
            value: 0.5,
          },
          intensity: 0.5,
          valence: 0,
          arousal: 0.5,
        }),
        ...emotion,
      },
    }));
  }, []);

  const handleAddPoint = () => {
    if (newPoint.title && newPoint.description) {
      const point: StoryPoint = {
        id: uuidv4(),
        title: newPoint.title,
        description: newPoint.description,
        timestamp: Date.now(),
        type: newPoint.type as 'scene' | 'event' | 'milestone',
        characters: newPoint.characters || [],
        themes: newPoint.themes || [],
        conflicts: newPoint.conflicts || [],
        emotionalTone: newPoint.emotionalTone || {
          primary: {
            name: 'Neutral',
            category: EmotionCategory.Joy,
            value: 0.5,
          },
          intensity: 0.5,
          valence: 0,
          arousal: 0.5,
        },
      };

      setFormData(prev => ({
        ...prev,
        storyPoints: [...prev.storyPoints, point],
      }));

      setNewPoint({
        title: '',
        description: '',
        type: 'scene',
        characters: [],
        themes: [],
        conflicts: [],
      });
    }
  };

  const handleRemovePoint = (pointId: string) => {
    setFormData(prev => ({
      ...prev,
      storyPoints: prev.storyPoints.filter(p => p.id !== pointId),
    }));
  };

  const handleAddTheme = (themeId: string) => {
    const theme = availableThemes.find(t => t.id === themeId);
    if (theme) {
      const themeRef: ThemeReference = {
        themeId: theme.id,
        strength: 0.5,
        context: '',
      };
      setNewPoint(prev => ({
        ...prev,
        themes: [...(prev.themes || []), themeRef],
      }));
    }
  };

  const handleAddConflict = (type: ConflictType) => {
    const conflict: ConflictReference = {
      conflictId: uuidv4(),
      intensity: 0.5,
      development: '',
    };
    setNewPoint(prev => ({
      ...prev,
      conflicts: [...(prev.conflicts || []), conflict],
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
          <FormControl fullWidth>
            <InputLabel>Arc Type</InputLabel>
            <Select
              value={formData.type}
              onChange={e =>
                setFormData({ ...formData, type: e.target.value as ArcType })
              }
            >
              {Object.values(ArcType).map(type => (
                <MenuItem key={type} value={type}>
                  {type
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, l => l.toUpperCase())}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Title"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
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
          <Typography variant="h6" gutterBottom>
            Story Points
          </Typography>
          {formData.storyPoints.map((point, index) => (
            <Accordion key={point.id} sx={{ mb: 2 }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography>{point.title}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Typography variant="body2">{point.description}</Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {point.characters.map(charId => {
                      const char = availableCharacters.find(
                        c => c.id === charId
                      );
                      return (
                        <Chip
                          key={charId}
                          label={char?.name || 'Unknown'}
                          onDelete={() => {
                            const updatedPoints = [...formData.storyPoints];
                            updatedPoints[index].characters =
                              point.characters.filter(id => id !== charId);
                            setFormData({
                              ...formData,
                              storyPoints: updatedPoints,
                            });
                          }}
                        />
                      );
                    })}
                  </Box>
                  <IconButton
                    onClick={() => handleRemovePoint(point.id)}
                    color="error"
                    sx={{ alignSelf: 'flex-end' }}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </AccordionDetails>
            </Accordion>
          ))}
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Add New Point
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                label="Title"
                value={newPoint.title}
                onChange={e =>
                  setNewPoint({ ...newPoint, title: e.target.value })
                }
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={newPoint.description}
                onChange={e =>
                  setNewPoint({ ...newPoint, description: e.target.value })
                }
              />
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={newPoint.type}
                  onChange={e =>
                    setNewPoint({
                      ...newPoint,
                      type: e.target.value as StoryPoint['type'],
                    })
                  }
                >
                  <MenuItem value="scene">Scene</MenuItem>
                  <MenuItem value="event">Event</MenuItem>
                  <MenuItem value="milestone">Milestone</MenuItem>
                </Select>
              </FormControl>

              <FormControl fullWidth>
                <InputLabel>Characters</InputLabel>
                <Select
                  multiple
                  value={newPoint.characters || []}
                  onChange={e =>
                    setNewPoint({
                      ...newPoint,
                      characters: e.target.value as string[],
                    })
                  }
                  renderValue={selected => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map(value => {
                        const char = availableCharacters.find(
                          c => c.id === value
                        );
                        return (
                          <Chip key={value} label={char?.name || 'Unknown'} />
                        );
                      })}
                    </Box>
                  )}
                >
                  {availableCharacters.map(char => (
                    <MenuItem key={char.id} value={char.id}>
                      {char.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Typography gutterBottom>Emotional Tone</Typography>
              <Box sx={{ px: 2 }}>
                <Typography variant="caption">Intensity</Typography>
                <Slider
                  value={newPoint.emotionalTone?.intensity || 0.5}
                  onChange={(_, value) =>
                    handleEmotionChange({ intensity: value as number })
                  }
                  min={0}
                  max={1}
                  step={0.1}
                />
                <Typography variant="caption">Valence</Typography>
                <Slider
                  value={newPoint.emotionalTone?.valence || 0}
                  onChange={(_, value) =>
                    handleEmotionChange({ valence: value as number })
                  }
                  min={-1}
                  max={1}
                  step={0.1}
                />
                <Typography variant="caption">Arousal</Typography>
                <Slider
                  value={newPoint.emotionalTone?.arousal || 0.5}
                  onChange={(_, value) =>
                    handleEmotionChange({ arousal: value as number })
                  }
                  min={0}
                  max={1}
                  step={0.1}
                />
              </Box>

              <Button
                variant="contained"
                onClick={handleAddPoint}
                startIcon={<AddIcon />}
                disabled={!newPoint.title || !newPoint.description}
              >
                Add Point
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Box
            sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}
          >
            <Button variant="outlined" onClick={onCancel}>
              Cancel
            </Button>
            <Button variant="contained" type="submit">
              {arc ? 'Update' : 'Create'} Arc
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
