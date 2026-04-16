import {
  Avatar,
  Badge,
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Typography,
  styled,
} from '@mui/material';
import React from 'react';
import { useCollaboration } from '../../contexts/CollaborationContext';
import type { UserPresence as UserPresenceType } from '../../services/websocket/WebSocketService';

const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    backgroundColor: '#44b700',
    color: '#44b700',
    boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    '&::after': {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      borderRadius: '50%',
      animation: 'ripple 1.2s infinite ease-in-out',
      border: '1px solid currentColor',
      content: '""',
    },
  },
  '@keyframes ripple': {
    '0%': {
      transform: 'scale(.8)',
      opacity: 1,
    },
    '100%': {
      transform: 'scale(2.4)',
      opacity: 0,
    },
  },
}));

const getStatusColor = (status: UserPresenceType['status']) => {
  switch (status) {
    case 'online':
      return '#44b700';
    case 'away':
      return '#ffa726';
    case 'offline':
      return '#bdbdbd';
    default:
      return '#bdbdbd';
  }
};

export const UserPresence: React.FC = () => {
  const { activeUsers } = useCollaboration();

  return (
    <Paper elevation={3} sx={{ p: 2, maxWidth: 300 }}>
      <Typography variant="h6" gutterBottom>
        Active Users ({activeUsers.length})
      </Typography>
      <List>
        {activeUsers.map(user => (
          <ListItem
            key={user.userId}
            sx={{
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <ListItemAvatar>
              <StyledBadge
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                variant="dot"
                sx={{
                  '& .MuiBadge-badge': {
                    backgroundColor: getStatusColor(user.status),
                  },
                }}
              >
                <Avatar alt={user.username}>{user.username.charAt(0).toUpperCase()}</Avatar>
              </StyledBadge>
            </ListItemAvatar>
            <ListItemText
              primary={user.username}
              secondary={
                <Box component="span" sx={{ display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="caption" color="text.secondary">
                    {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                  </Typography>
                  {user.currentDocument && (
                    <Typography variant="caption" color="text.secondary">
                      Working on: {user.currentDocument}
                    </Typography>
                  )}
                  {user.cursor && (
                    <Typography variant="caption" color="text.secondary">
                      Cursor at: Line {user.cursor.line}, Col {user.cursor.column}
                    </Typography>
                  )}
                </Box>
              }
            />
          </ListItem>
        ))}
        {activeUsers.length === 0 && (
          <ListItem>
            <ListItemText primary="No active users" secondary="You're the only one here" />
          </ListItem>
        )}
      </List>
    </Paper>
  );
};
