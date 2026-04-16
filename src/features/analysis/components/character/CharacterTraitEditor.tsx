import AddIcon from '@mui/icons-material/Add';
import {
  Box,
  Chip,
  Grid,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Character } from '@/features/analysis/components/character/types';

interface CharacterTraitEditorProps {
  character: Character;
  onUpdate: (characterId: string, trait: string, value: string) => void;
}

const CharacterTraitEditor = ({
  character,
  onUpdate,
}: CharacterTraitEditorProps) => {
  const [newTrait, setNewTrait] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [newConflict, setNewConflict] = useState('');

  const handleAddTrait = () => {
    if (newTrait.trim()) {
      onUpdate(
        character.id,
        'traits',
        JSON.stringify([...character.traits, newTrait.trim()])
      );
      setNewTrait('');
    }
  };

  const handleRemoveTrait = (trait: string) => {
    onUpdate(
      character.id,
      'traits',
      JSON.stringify(character.traits.filter(t => t !== trait))
    );
  };

  const handleAddGoal = () => {
    if (newGoal.trim()) {
      onUpdate(
        character.id,
        'goals',
        JSON.stringify([...character.goals, newGoal.trim()])
      );
      setNewGoal('');
    }
  };

  const handleRemoveGoal = (goal: string) => {
    onUpdate(
      character.id,
      'goals',
      JSON.stringify(character.goals.filter(g => g !== goal))
    );
  };

  const handleAddConflict = () => {
    if (newConflict.trim()) {
      onUpdate(
        character.id,
        'conflicts',
        JSON.stringify([...character.conflicts, newConflict.trim()])
      );
      setNewConflict('');
    }
  };

  const handleRemoveConflict = (conflict: string) => {
    onUpdate(
      character.id,
      'conflicts',
      JSON.stringify(character.conflicts.filter(c => c !== conflict))
    );
  };

  return (
    <Grid container spacing={3}>
      {/* Basic Info */}
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom>
          {character.name}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          {character.role}
        </Typography>
      </Grid>

      {/* Background */}
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Background"
          multiline
          rows={3}
          value={character.background}
          onChange={e => onUpdate(character.id, 'background', e.target.value)}
        />
      </Grid>

      {/* Traits */}
      <Grid item xs={12}>
        <Typography variant="subtitle1" gutterBottom>
          Traits
        </Typography>
        <Box sx={{ mb: 2 }}>
          {character.traits.map(trait => (
            <Chip
              key={trait}
              label={trait}
              onDelete={() => handleRemoveTrait(trait)}
              sx={{ m: 0.5 }}
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            label="Add trait"
            value={newTrait}
            onChange={e => setNewTrait(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleAddTrait()}
          />
          <IconButton onClick={handleAddTrait} color="primary">
            <AddIcon />
          </IconButton>
        </Box>
      </Grid>

      {/* Goals */}
      <Grid item xs={12}>
        <Typography variant="subtitle1" gutterBottom>
          Goals
        </Typography>
        <Box sx={{ mb: 2 }}>
          {character.goals.map(goal => (
            <Chip
              key={goal}
              label={goal}
              onDelete={() => handleRemoveGoal(goal)}
              sx={{ m: 0.5 }}
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            label="Add goal"
            value={newGoal}
            onChange={e => setNewGoal(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleAddGoal()}
          />
          <IconButton onClick={handleAddGoal} color="primary">
            <AddIcon />
          </IconButton>
        </Box>
      </Grid>

      {/* Conflicts */}
      <Grid item xs={12}>
        <Typography variant="subtitle1" gutterBottom>
          Conflicts
        </Typography>
        <Box sx={{ mb: 2 }}>
          {character.conflicts.map(conflict => (
            <Chip
              key={conflict}
              label={conflict}
              onDelete={() => handleRemoveConflict(conflict)}
              sx={{ m: 0.5 }}
            />
          ))}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            size="small"
            label="Add conflict"
            value={newConflict}
            onChange={e => setNewConflict(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleAddConflict()}
          />
          <IconButton onClick={handleAddConflict} color="primary">
            <AddIcon />
          </IconButton>
        </Box>
      </Grid>
    </Grid>
  );
};

export default CharacterTraitEditor;
