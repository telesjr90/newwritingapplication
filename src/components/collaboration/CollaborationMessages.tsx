import ChatIcon from '@mui/icons-material/Chat';
import CommentIcon from '@mui/icons-material/Comment';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SendIcon from '@mui/icons-material/Send';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { useCollaboration } from '../../contexts/CollaborationContext';
import type { CollaborationMessage } from '../../services/websocket/WebSocketService';

interface MessageItemProps {
  message: CollaborationMessage;
  onReply: (message: CollaborationMessage) => void;
}

const MessageItem: React.FC<MessageItemProps> = ({ message, onReply }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleReply = () => {
    onReply(message);
    handleMenuClose();
  };

  const getMessageIcon = () => {
    switch (message.type) {
      case 'chat':
        return <ChatIcon fontSize="small" />;
      case 'comment':
        return <CommentIcon fontSize="small" />;
      case 'suggestion':
        return <LightbulbIcon fontSize="small" />;
      default:
        return <ChatIcon fontSize="small" />;
    }
  };

  return (
    <ListItem
      alignItems="flex-start"
      secondaryAction={
        <IconButton edge="end" onClick={handleMenuClick}>
          <MoreVertIcon />
        </IconButton>
      }
    >
      <ListItemAvatar>
        <Avatar>{message.username.charAt(0).toUpperCase()}</Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="subtitle2">{message.username}</Typography>
            <Chip
              icon={getMessageIcon()}
              label={message.type}
              size="small"
              color={message.type === 'suggestion' ? 'secondary' : 'default'}
            />
          </Box>
        }
        secondary={
          <Box>
            <Typography variant="body2" color="text.primary" sx={{ mt: 1 }}>
              {message.content}
            </Typography>
            {message.position && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                at Line {message.position.line}, Column {message.position.column}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
              {new Date(message.timestamp).toLocaleString()}
            </Typography>
          </Box>
        }
      />
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={handleReply}>Reply</MenuItem>
      </Menu>
    </ListItem>
  );
};

export const CollaborationMessages: React.FC<{ documentId: string }> = ({ documentId }) => {
  const { messages, sendMessage } = useCollaboration();
  const [newMessage, setNewMessage] = useState('');
  const [messageType, setMessageType] = useState<'chat' | 'comment' | 'suggestion'>('chat');
  const [replyTo, setReplyTo] = useState<CollaborationMessage | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const documentMessages = messages.filter(m => m.documentId === documentId);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!newMessage.trim()) return;

    const content = replyTo ? `Reply to ${replyTo.username}: ${newMessage}` : newMessage;

    sendMessage({
      type: messageType,
      content,
      documentId,
      position: replyTo?.position,
    });

    setNewMessage('');
    setReplyTo(null);
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleReply = (message: CollaborationMessage) => {
    setReplyTo(message);
    setMessageType(message.type);
  };

  return (
    <Paper elevation={3} sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6">Collaboration Messages</Typography>
      </Box>

      <List sx={{ flex: 1, overflow: 'auto', px: 2 }}>
        {documentMessages.map((message, index) => (
          <React.Fragment key={index}>
            <MessageItem message={message} onReply={handleReply} />
            {index < documentMessages.length - 1 && <Divider variant="inset" component="li" />}
          </React.Fragment>
        ))}
        <div ref={messagesEndRef} />
      </List>

      {replyTo && (
        <Box sx={{ px: 2, py: 1, bgcolor: 'action.hover' }}>
          <Typography variant="caption">
            Replying to {replyTo.username}'s {replyTo.type}
          </Typography>
          <Button size="small" sx={{ ml: 1 }} onClick={() => setReplyTo(null)}>
            Cancel
          </Button>
        </Box>
      )}

      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ mb: 1 }}>
          <Chip
            icon={<ChatIcon />}
            label="Chat"
            clickable
            color={messageType === 'chat' ? 'primary' : 'default'}
            onClick={() => setMessageType('chat')}
            sx={{ mr: 1 }}
          />
          <Chip
            icon={<CommentIcon />}
            label="Comment"
            clickable
            color={messageType === 'comment' ? 'primary' : 'default'}
            onClick={() => setMessageType('comment')}
            sx={{ mr: 1 }}
          />
          <Chip
            icon={<LightbulbIcon />}
            label="Suggestion"
            clickable
            color={messageType === 'suggestion' ? 'primary' : 'default'}
            onClick={() => setMessageType('suggestion')}
          />
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            multiline
            maxRows={4}
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            size="small"
          />
          <IconButton color="primary" onClick={handleSend} disabled={!newMessage.trim()}>
            <SendIcon />
          </IconButton>
        </Box>
      </Box>
    </Paper>
  );
};
