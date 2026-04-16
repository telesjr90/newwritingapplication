import {
  Box,
  Button,
  Chip,
  FormControl,
  Grid,
  InputLabel,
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
  Conflict,
  ConflictResolution,
  ConflictType,
  Theme,
} from '@/components/editors/types/throughline';

interface ConflictEditorProps {
  conflict?: Conflict;
  availableThemes: Theme[];
  availableCharacters: Array<{ id: string; name: string }>;
  onSave: (conflict: Conflict) => void;
  onCancel: () => void;
}

export const ConflictEditor: React.FC<ConflictEditorProps> = ({
  conflict,
  availableThemes,
  availableCharacters,
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState<Conflict>(
    conflict || {
      id: uuidv4(),
      type: ConflictType.Interpersonal,
      description: '',
      parties: [],
      stakes: '',
      intensity: 0.5,
      relatedThemes: [],
    }
  );

  const [resolution, setResolution] = useState<Partial<ConflictResolution>>(
    formData.resolution || {
      description: '',
      outcome: 'unresolved',
      impact: 0,
    }
  );

  const handleAddParty = (characterId: string) => {
    if (!formData.parties.includes(characterId)) {
      setFormData(prev => ({
        ...prev,
        parties: [...prev.parties, characterId],
      }));
    }
  };

  const handleRemoveParty = (characterId: string) => {
    setFormData(prev => ({
      ...prev,
      parties: prev.parties.filter(id => id !== characterId),
    }));
  };

  const handleAddTheme = (themeId: string) => {
    if (!formData.relatedThemes.includes(themeId)) {
      setFormData(prev => ({
        ...prev,
        relatedThemes: [...prev.relatedThemes, themeId],
      }));
    }
  };

  const handleRemoveTheme = (themeId: string) => {
    setFormData(prev => ({
      ...prev,
      relatedThemes: prev.relatedThemes.filter(id => id !== themeId),
    }));
  };

  const handleUpdateResolution = (update: Partial<ConflictResolution>) => {
    setResolution(prev => ({
      ...prev,
      ...update,
    }));

    if (resolution.description && resolution.outcome) {
      setFormData(prev => ({
        ...prev,
        resolution: {
          storyPointId: uuidv4(), // This should ideally come from a selected story point
          description: resolution.description || '',
          outcome: resolution.outcome as
            | 'resolved'
            | 'unresolved'
            | 'transformed',
          impact: resolution.impact || 0,
        },
      }));
    }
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
            <InputLabel>Conflict Type</InputLabel>
            <Select
              value={formData.type}
              onChange={e =>
                setFormData({
                  ...formData,
                  type: e.target.value as ConflictType,
                })
              }
            >
              {Object.values(ConflictType).map(type => (
                <MenuItem key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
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
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            multiline
            rows={2}
            label="Stakes"
            value={formData.stakes}
            onChange={e => setFormData({ ...formData, stakes: e.target.value })}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <Typography gutterBottom>Intensity</Typography>
          <Slider
            value={formData.intensity}
            onChange={(_, value) =>
              setFormData({ ...formData, intensity: value as number })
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
              Involved Parties
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
              {formData.parties.map(partyId => {
                const character = availableCharacters.find(
                  c => c.id === partyId
                );
                return (
                  <Chip
                    key={partyId}
                    label={character?.name || 'Unknown'}
                    onDelete={() => handleRemoveParty(partyId)}
                  />
                );
              })}
            </Box>

            <FormControl fullWidth>
              <InputLabel>Add Party</InputLabel>
              <Select
                value=""
                onChange={e => handleAddParty(e.target.value as string)}
              >
                {availableCharacters
                  .filter(char => !formData.parties.includes(char.id))
                  .map(char => (
                    <MenuItem key={char.id} value={char.id}>
                      {char.name}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Related Themes
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
              {formData.relatedThemes.map(themeId => {
                const theme = availableThemes.find(t => t.id === themeId);
                return (
                  <Chip
                    key={themeId}
                    label={theme?.name || 'Unknown'}
                    onDelete={() => handleRemoveTheme(themeId)}
                  />
                );
              })}
            </Box>

            <FormControl fullWidth>
              <InputLabel>Add Theme</InputLabel>
              <Select
                value=""
                onChange={e => handleAddTheme(e.target.value as string)}
              >
                {availableThemes
                  .filter(theme => !formData.relatedThemes.includes(theme.id))
                  .map(theme => (
                    <MenuItem key={theme.id} value={theme.id}>
                      {theme.name}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Resolution
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Resolution Description"
                  value={resolution.description || ''}
                  onChange={e =>
                    handleUpdateResolution({ description: e.target.value })
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Outcome</InputLabel>
                  <Select
                    value={resolution.outcome || 'unresolved'}
                    onChange={e =>
                      handleUpdateResolution({
                        outcome: e.target
                          .value as ConflictResolution['outcome'],
                      })
                    }
                  >
                    <MenuItem value="resolved">Resolved</MenuItem>
                    <MenuItem value="unresolved">Unresolved</MenuItem>
                    <MenuItem value="transformed">Transformed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography gutterBottom>Impact</Typography>
                <Slider
                  value={resolution.impact || 0}
                  onChange={(_, value) =>
                    handleUpdateResolution({ impact: value as number })
                  }
                  min={-1}
                  max={1}
                  step={0.1}
                  valueLabelDisplay="auto"
                  marks={[
                    { value: -1, label: 'Negative' },
                    { value: 0, label: 'Neutral' },
                    { value: 1, label: 'Positive' },
                  ]}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button variant="outlined" onClick={onCancel}>
              Cancel
            </Button>
            <Button variant="contained" type="submit">
              {conflict ? 'Update' : 'Create'} Conflict
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};
