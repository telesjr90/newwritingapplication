import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import ShareIcon from '@mui/icons-material/Share';
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

interface Permission {
  userId: string;
  username: string;
  role: 'viewer' | 'editor' | 'owner';
  lastAccess?: Date;
}

interface DocumentSharingProps {
  documentId: string;
  currentUserRole: Permission['role'];
  permissions: Permission[];
  onPermissionChange: (userId: string, role: Permission['role']) => void;
  onPermissionRemove: (userId: string) => void;
  onShareLink: () => string;
  onAddCollaborator: (email: string, role: Permission['role']) => Promise<void>;
}

export const DocumentSharing: React.FC<DocumentSharingProps> = ({
  documentId,
  currentUserRole,
  permissions,
  onPermissionChange,
  onPermissionRemove,
  onShareLink,
  onAddCollaborator,
}) => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newCollaboratorEmail, setNewCollaboratorEmail] = useState('');
  const [newCollaboratorRole, setNewCollaboratorRole] = useState<Permission['role']>('viewer');
  const [error, setError] = useState<string | null>(null);
  const [shareLink, setShareLink] = useState<string | null>(null);

  const handleAddCollaborator = async () => {
    try {
      await onAddCollaborator(newCollaboratorEmail, newCollaboratorRole);
      setIsAddDialogOpen(false);
      setNewCollaboratorEmail('');
      setNewCollaboratorRole('viewer');
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add collaborator');
    }
  };

  const handleGenerateShareLink = () => {
    const link = onShareLink();
    setShareLink(link);
    navigator.clipboard.writeText(link);
  };

  const getRoleColor = (role: Permission['role']) => {
    switch (role) {
      case 'owner':
        return 'error';
      case 'editor':
        return 'primary';
      case 'viewer':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">Document Sharing</Typography>
        <Stack direction="row" spacing={1}>
          <Button startIcon={<ShareIcon />} variant="outlined" onClick={handleGenerateShareLink}>
            Share Link
          </Button>
          {currentUserRole !== 'viewer' && (
            <Button
              startIcon={<PersonAddIcon />}
              variant="contained"
              onClick={() => setIsAddDialogOpen(true)}
            >
              Add Collaborator
            </Button>
          )}
        </Stack>
      </Box>

      {shareLink && (
        <Alert
          severity="info"
          action={
            <IconButton size="small" onClick={() => navigator.clipboard.writeText(shareLink)}>
              <ContentCopyIcon fontSize="small" />
            </IconButton>
          }
          onClose={() => setShareLink(null)}
          sx={{ mb: 2 }}
        >
          Share link copied to clipboard!
        </Alert>
      )}

      <List>
        {permissions.map(permission => (
          <ListItem key={permission.userId}>
            <ListItemText
              primary={permission.username}
              secondary={
                permission.lastAccess
                  ? `Last accessed: ${permission.lastAccess.toLocaleString()}`
                  : 'Never accessed'
              }
            />
            <ListItemSecondaryAction>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {currentUserRole === 'owner' && permission.role !== 'owner' ? (
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <Select
                      value={permission.role}
                      onChange={e =>
                        onPermissionChange(permission.userId, e.target.value as Permission['role'])
                      }
                    >
                      <MenuItem value="viewer">Viewer</MenuItem>
                      <MenuItem value="editor">Editor</MenuItem>
                    </Select>
                  </FormControl>
                ) : (
                  <Chip
                    label={permission.role}
                    size="small"
                    color={getRoleColor(permission.role)}
                  />
                )}
                {currentUserRole === 'owner' && permission.role !== 'owner' && (
                  <IconButton edge="end" onClick={() => onPermissionRemove(permission.userId)}>
                    <DeleteIcon />
                  </IconButton>
                )}
              </Box>
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>

      <Dialog open={isAddDialogOpen} onClose={() => setIsAddDialogOpen(false)}>
        <DialogTitle>Add Collaborator</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              fullWidth
              label="Email"
              value={newCollaboratorEmail}
              onChange={e => setNewCollaboratorEmail(e.target.value)}
              type="email"
            />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={newCollaboratorRole}
                label="Role"
                onChange={e => setNewCollaboratorRole(e.target.value as Permission['role'])}
              >
                <MenuItem value="viewer">Viewer</MenuItem>
                <MenuItem value="editor">Editor</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleAddCollaborator}
            variant="contained"
            disabled={!newCollaboratorEmail}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};
