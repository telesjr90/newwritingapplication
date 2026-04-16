import { useCharacterRelationships } from '@/features/characters/hooks/useCharacterRelationships';
import { useCharacters } from '@/features/characters/hooks/useCharacters';
import { selectSelectedCharacter } from '@/features/characters/store/charactersSelectors';
import { Character, CharacterTrait } from '@/features/characters/types';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import React, { useCallback, useState } from 'react';
import { useSelector } from 'react-redux';

interface CharacterEditorProps {
  onClose?: () => void;
}

export const CharacterEditor: React.FC<CharacterEditorProps> = ({ onClose }) => {
  const theme = useTheme();
  const character = useSelector(selectSelectedCharacter);
  const { updateCharacterById } = useCharacters();
  const { addRelationship, updateRelationship, removeRelationship } = useCharacterRelationships(
    character?.id || ''
  );
  const [editMode, setEditMode] = useState<'basic' | 'traits' | 'relationships' | 'goals'>('basic');

  const handleBasicInfoUpdate = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!character) return;

      const formData = new FormData(e.currentTarget);
      const updates = {
        name: formData.get('name') as string,
        description: formData.get('description') as string,
        role: formData.get('role') as Character['role'],
        background: formData.get('background') as string,
        notes: formData.get('notes') as string,
        updatedAt: new Date().toISOString(),
      };

      await updateCharacterById(character.id, updates);
    },
    [character, updateCharacterById]
  );

  const handleTraitUpdate = useCallback(
    (trait: CharacterTrait, value: number) => {
      if (!character) return;

      const updatedTraits = character.traits.map(t =>
        t.name === trait.name ? { ...t, value } : t
      );

      updateCharacterById(character.id, {
        traits: updatedTraits,
        updatedAt: new Date().toISOString(),
      });
    },
    [character, updateCharacterById]
  );

  const handleAddTrait = useCallback(
    (name: string) => {
      if (!character) return;

      const newTrait: CharacterTrait = {
        name,
        value: 0.5,
        evolution: [],
      };

      updateCharacterById(character.id, {
        traits: [...character.traits, newTrait],
        updatedAt: new Date().toISOString(),
      });
    },
    [character, updateCharacterById]
  );

  if (!character) {
    return (
      <Box role="alert" className="p-4 text-center" sx={{ color: theme.palette.text.secondary }}>
        No character selected
      </Box>
    );
  }

  return (
    <Box
      className="character-editor"
      role="main"
      aria-label="Character Editor"
      sx={{
        p: 4,
        height: '100%',
        overflow: 'auto',
        '& .MuiFormControl-root': { mb: 3 },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4,
        }}
      >
        <Typography variant="h2" component="h1">
          {character.name}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {['basic', 'traits', 'relationships', 'goals'].map(mode => (
            <Button
              key={mode}
              onClick={() => setEditMode(mode as typeof editMode)}
              variant={editMode === mode ? 'contained' : 'outlined'}
              aria-pressed={editMode === mode}
              sx={{ textTransform: 'capitalize' }}
            >
              {mode}
            </Button>
          ))}
          {onClose && (
            <Button
              onClick={onClose}
              variant="outlined"
              aria-label="Close character editor"
              sx={{ ml: 2 }}
            >
              Close
            </Button>
          )}
        </Box>
      </Box>

      {editMode === 'basic' && (
        <form onSubmit={handleBasicInfoUpdate} noValidate>
          <TextField
            id="name"
            name="name"
            label="Name"
            defaultValue={character.name}
            required
            aria-required="true"
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel id="role-label">Role</InputLabel>
            <Select
              labelId="role-label"
              id="role"
              name="role"
              defaultValue={character.role}
              label="Role"
              required
              aria-required="true"
            >
              <MenuItem value="protagonist">Protagonist</MenuItem>
              <MenuItem value="antagonist">Antagonist</MenuItem>
              <MenuItem value="supporting">Supporting</MenuItem>
              <MenuItem value="minor">Minor</MenuItem>
            </Select>
          </FormControl>
          <TextField
            id="description"
            name="description"
            label="Description"
            defaultValue={character.description}
            multiline
            rows={3}
            aria-label="Character description"
          />
          <TextField
            id="background"
            name="background"
            label="Background"
            defaultValue={character.background}
            multiline
            rows={5}
            aria-label="Character background"
          />
          <TextField
            id="notes"
            name="notes"
            label="Notes"
            defaultValue={character.notes}
            multiline
            rows={3}
            aria-label="Additional notes"
          />
          <Button type="submit" variant="contained" color="primary" sx={{ mt: 2 }}>
            Save Changes
          </Button>
        </form>
      )}

      {editMode === 'traits' && (
        <Box role="region" aria-label="Character Traits">
          <Box sx={{ display: 'flex', gap: 2, mb: 4 }}>
            <TextField
              id="new-trait"
              placeholder="New trait name"
              aria-label="Enter new trait name"
              onKeyPress={e => {
                if (e.key === 'Enter') {
                  const input = e.target as HTMLInputElement;
                  handleAddTrait(input.value);
                  input.value = '';
                }
              }}
            />
            <Button
              onClick={() => {
                const input = document.getElementById('new-trait') as HTMLInputElement;
                if (input.value) {
                  handleAddTrait(input.value);
                  input.value = '';
                }
              }}
              variant="contained"
              aria-label="Add new trait"
            >
              Add Trait
            </Button>
          </Box>
          {character.traits.map(trait => (
            <Box
              key={trait.name}
              sx={{
                border: 1,
                borderColor: 'divider',
                p: 4,
                borderRadius: 1,
                mb: 2,
              }}
            >
              <Typography variant="h6" component="h3">
                {trait.name}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={trait.value}
                  onChange={e => handleTraitUpdate(trait, parseFloat(e.target.value))}
                  aria-label={`${trait.name} value`}
                  style={{ width: '200px' }}
                />
                <Typography variant="body2" color="text.secondary">
                  {Math.round(trait.value * 100)}%
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {editMode === 'relationships' && (
        <Box role="region" aria-label="Character Relationships">
          {/* Relationship editor implementation */}
        </Box>
      )}

      {editMode === 'goals' && (
        <Box role="region" aria-label="Character Goals">
          {/* Goals editor implementation */}
        </Box>
      )}
    </Box>
  );
};
