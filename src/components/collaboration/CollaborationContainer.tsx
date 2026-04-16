import { Box, Grid, useTheme } from '@mui/material';
import React, { useEffect } from 'react';
import { useCollaboration } from '../../contexts/CollaborationContext';
import { CollaborationMessages } from './CollaborationMessages';
import { DocumentSharing } from './DocumentSharing';
import { UserPresence } from './UserPresence';

interface CollaborationContainerProps {
  documentId: string;
  currentUserRole: 'viewer' | 'editor' | 'owner';
  permissions: Array<{
    userId: string;
    username: string;
    role: 'viewer' | 'editor' | 'owner';
    lastAccess?: Date;
  }>;
  onPermissionChange: (userId: string, role: 'viewer' | 'editor' | 'owner') => void;
  onPermissionRemove: (userId: string) => void;
  onAddCollaborator: (email: string, role: 'viewer' | 'editor' | 'owner') => Promise<void>;
}

export const CollaborationContainer: React.FC<CollaborationContainerProps> = ({
  documentId,
  currentUserRole,
  permissions,
  onPermissionChange,
  onPermissionRemove,
  onAddCollaborator,
}) => {
  const theme = useTheme();
  const { connect, disconnect, joinDocument, leaveDocument, updatePresence } = useCollaboration();

  useEffect(() => {
    // Connect to WebSocket when component mounts
    const connectToWebSocket = async () => {
      try {
        // In a real app, you would get this token from your auth system
        const token = 'dummy-token';
        await connect(token);
        joinDocument(documentId);
        updatePresence({
          status: 'online',
          currentDocument: documentId,
        });
      } catch (error) {
        console.error('Failed to connect to WebSocket:', error);
      }
    };

    connectToWebSocket();

    // Cleanup when component unmounts
    return () => {
      leaveDocument(documentId);
      disconnect();
    };
  }, [connect, disconnect, documentId, joinDocument, leaveDocument, updatePresence]);

  const handleShareLink = () => {
    // In a real app, this would generate a unique sharing link
    const baseUrl = window.location.origin;
    return `${baseUrl}/document/${documentId}/shared`;
  };

  return (
    <Box sx={{ height: '100%', p: 2 }}>
      <Grid container spacing={2} sx={{ height: '100%' }}>
        {/* Left sidebar - User presence */}
        <Grid item xs={12} md={3}>
          <UserPresence />
        </Grid>

        {/* Main content - Messages */}
        <Grid item xs={12} md={6}>
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ flexGrow: 1, minHeight: 0 }}>
              <CollaborationMessages documentId={documentId} />
            </Box>
          </Box>
        </Grid>

        {/* Right sidebar - Document sharing */}
        <Grid item xs={12} md={3}>
          <DocumentSharing
            documentId={documentId}
            currentUserRole={currentUserRole}
            permissions={permissions}
            onPermissionChange={onPermissionChange}
            onPermissionRemove={onPermissionRemove}
            onShareLink={handleShareLink}
            onAddCollaborator={onAddCollaborator}
          />
        </Grid>
      </Grid>
    </Box>
  );
};
