import {
  Character,
  EditOperation,
  RelationType,
  Relationship,
} from '@/components/muse/types/characterRelationships';
import { Add as AddIcon, Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  TextField,
  Typography,
} from '@mui/material';
import React, { useCallback, useState } from 'react';

interface CharacterRelationshipBuilderProps {
  characters: Character[];
  relationships: Relationship[];
  onEdit: (operation: EditOperation) => void;
  selectedCharacterId?: string;
  readOnly?: boolean;
}

interface RelationshipFormData {
  sourceId: string;
  targetId: string;
  type: RelationType;
  strength: number;
  description: string;
}

const defaultRelationship: RelationshipFormData = {
  sourceId: '',
  targetId: '',
  type: RelationType.Other,
  strength: 0.5,
  description: '',
};

export const CharacterRelationshipBuilder: React.FC<CharacterRelationshipBuilderProps> = ({
  characters,
  relationships,
  onEdit,
  selectedCharacterId,
  readOnly = false,
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRelationship, setEditingRelationship] = useState<RelationshipFormData | null>(null);
  const [formData, setFormData] = useState<RelationshipFormData>(defaultRelationship);

  const handleOpen = useCallback(
    (relationship?: Relationship) => {
      if (relationship) {
        setFormData({
          sourceId: relationship.sourceId,
          targetId: relationship.targetId,
          type: relationship.type,
          strength: relationship.strength,
          description: relationship.attributes.get('description') || '',
        });
        setEditingRelationship(relationship);
      } else {
        setFormData({
          ...defaultRelationship,
          sourceId: selectedCharacterId || '',
        });
        setEditingRelationship(null);
      }
      setDialogOpen(true);
    },
    [selectedCharacterId]
  );

  const handleClose = () => {
    setDialogOpen(false);
    setEditingRelationship(null);
    setFormData(defaultRelationship);
  };

  const handleSubmit = () => {
    const timestamp = Date.now();
    const relationshipData: Partial<Relationship> = {
      sourceId: formData.sourceId,
      targetId: formData.targetId,
      type: formData.type,
      strength: formData.strength,
      attributes: new Map([['description', formData.description]]),
      dynamics: [],
      conflicts: [],
    };

    if (editingRelationship) {
      // Update existing relationship
      const operation: EditOperation = {
        type: 'update',
        target: 'relationship',
        id: editingRelationship.id,
        before: editingRelationship,
        after: { ...editingRelationship, ...relationshipData },
        timestamp,
      };
      onEdit(operation);
    } else {
      // Create new relationship
      const newRelationship: Relationship = {
        id: `rel_${timestamp}`,
        ...(relationshipData as Omit<Relationship, 'id'>),
      };
      const operation: EditOperation = {
        type: 'add',
        target: 'relationship',
        id: newRelationship.id,
        before: null,
        after: newRelationship,
        timestamp,
      };
      onEdit(operation);
    }

    handleClose();
  };

  const handleDelete = (relationship: Relationship) => {
    const operation: EditOperation = {
      type: 'delete',
      target: 'relationship',
      id: relationship.id,
      before: relationship,
      after: null,
      timestamp: Date.now(),
    };
    onEdit(operation);
  };

  const getCharacterName = (id: string) => {
    return characters.find(c => c.id === id)?.name || 'Unknown';
  };

  return (
    <Box data-testid="character-relationship-builder">
      {!readOnly && (
        <Button
          startIcon={<AddIcon />}
          variant="contained"
          color="primary"
          onClick={() => handleOpen()}
          sx={{ mb: 2 }}
          data-testid="add-relationship-button"
        >
          Add Relationship
        </Button>
      )}

      <Box data-testid="relationships-list">
        {relationships
          .filter(
            rel =>
              !selectedCharacterId ||
              rel.sourceId === selectedCharacterId ||
              rel.targetId === selectedCharacterId
          )
          .map(relationship => (
            <Box
              key={relationship.id}
              data-testid={`relationship-item-${relationship.id}`}
              sx={{
                display: 'flex',
                alignItems: 'center',
                p: 1,
                mb: 1,
                border: 1,
                borderColor: 'divider',
                borderRadius: 1,
              }}
            >
              <Typography sx={{ flex: 1 }}>
                {getCharacterName(relationship.sourceId)} → {relationship.type.toLowerCase()} →{' '}
                {getCharacterName(relationship.targetId)}
                {relationship.attributes.get('description') && (
                  <Typography variant="body2" color="text.secondary">
                    {relationship.attributes.get('description')}
                  </Typography>
                )}
              </Typography>
              {!readOnly && (
                <Box>
                  <IconButton
                    size="small"
                    onClick={() => handleOpen(relationship)}
                    aria-label="Edit relationship"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(relationship)}
                    aria-label="Delete relationship"
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              )}
            </Box>
          ))}
      </Box>

      <Dialog
        open={dialogOpen}
        onClose={handleClose}
        maxWidth="sm"
        fullWidth
        data-testid="relationship-dialog"
      >
        <DialogTitle>{editingRelationship ? 'Edit Relationship' : 'New Relationship'}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Source Character</InputLabel>
              <Select
                value={formData.sourceId}
                onChange={e =>
                  setFormData({
                    ...formData,
                    sourceId: e.target.value as string,
                  })
                }
                label="Source Character"
              >
                {characters.map(char => (
                  <MenuItem key={char.id} value={char.id}>
                    {char.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Target Character</InputLabel>
              <Select
                value={formData.targetId}
                onChange={e =>
                  setFormData({
                    ...formData,
                    targetId: e.target.value as string,
                  })
                }
                label="Target Character"
              >
                {characters
                  .filter(char => char.id !== formData.sourceId)
                  .map(char => (
                    <MenuItem key={char.id} value={char.id}>
                      {char.name}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Relationship Type</InputLabel>
              <Select
                value={formData.type}
                onChange={e =>
                  setFormData({
                    ...formData,
                    type: e.target.value as RelationType,
                  })
                }
                label="Relationship Type"
              >
                {Object.values(RelationType).map(type => (
                  <MenuItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box>
              <Typography gutterBottom>Relationship Strength</Typography>
              <Slider
                value={formData.strength}
                onChange={(_, value) => setFormData({ ...formData, strength: value as number })}
                step={0.1}
                marks
                min={0}
                max={1}
                valueLabelDisplay="auto"
              />
            </Box>

            <TextField
              label="Description"
              multiline
              rows={3}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={!formData.sourceId || !formData.targetId}
          >
            {editingRelationship ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CharacterRelationshipBuilder;
