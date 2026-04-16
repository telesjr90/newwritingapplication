import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Menu,
  MenuItem,
  Snackbar,
  TextField,
} from '@mui/material';
import React, { useState } from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import {
  FiChevronDown,
  FiChevronRight,
  FiEdit2,
  FiFile,
  FiFolder,
  FiPlus,
  FiSearch,
  FiTrash2,
} from 'react-icons/fi';
import styles from './ProjectExplorer.module.scss';

interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  path: string;
  parentId?: string;
}

interface ContextMenuState {
  mouseX: number;
  mouseY: number;
  node: FileNode | null;
}

interface ProjectExplorerProps {
  onFileSelect?: (path: string) => void;
  onFileCreate?: (path: string, type: 'file' | 'folder') => void;
  onFileDelete?: (path: string) => void;
  onFileRename?: (oldPath: string, newPath: string) => void;
  onFileDrop?: (sourceId: string, targetId: string) => void;
  rootFolder: FileNode;
}

interface FileOperationError {
  message: string;
  severity: 'error' | 'warning' | 'info' | 'success';
}

export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({
  onFileSelect,
  onFileCreate,
  onFileDelete,
  onFileRename,
  onFileDrop,
  rootFolder,
}) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newItemDialog, setNewItemDialog] = useState<{
    open: boolean;
    type: 'file' | 'folder';
    parentPath: string;
  } | null>(null);
  const [renameDialog, setRenameDialog] = useState<{
    open: boolean;
    node: FileNode | null;
  }>({ open: false, node: null });
  const [error, setError] = useState<FileOperationError | null>(null);

  const toggleFolder = (path: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedFolders(newExpanded);
  };

  const handleContextMenu = (event: React.MouseEvent, node: FileNode) => {
    event.preventDefault();
    setContextMenu({
      mouseX: event.clientX,
      mouseY: event.clientY,
      node,
    });
  };

  const handleContextMenuClose = () => {
    setContextMenu(null);
  };

  const handleNewItem = (type: 'file' | 'folder', parentPath: string) => {
    setNewItemDialog({ open: true, type, parentPath });
    handleContextMenuClose();
  };

  const handleNewItemSubmit = (name: string) => {
    if (!newItemDialog) {
      return;
    }

    try {
      const { type, parentPath } = newItemDialog;
      const newPath = `${parentPath}/${name}`;
      onFileCreate?.(newPath, type);
      setNewItemDialog(null);
    } catch (err) {
      setError({
        message: `Failed to create ${newItemDialog.type}: ${err.message}`,
        severity: 'error',
      });
    }
  };

  const handleDelete = (node: FileNode) => {
    try {
      onFileDelete?.(node.path);
      handleContextMenuClose();
    } catch (err) {
      setError({
        message: `Failed to delete ${node.name}: ${err.message}`,
        severity: 'error',
      });
    }
  };

  const handleRename = (node: FileNode) => {
    setRenameDialog({ open: true, node });
    handleContextMenuClose();
  };

  const handleRenameSubmit = (newName: string) => {
    if (!renameDialog.node) {
      return;
    }

    try {
      const oldPath = renameDialog.node.path;
      const newPath = oldPath.replace(renameDialog.node.name, newName);
      onFileRename?.(oldPath, newPath);
      setRenameDialog({ open: false, node: null });
    } catch (err) {
      setError({
        message: `Failed to rename ${renameDialog.node.name}: ${err.message}`,
        severity: 'error',
      });
    }
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) {
      return;
    }

    try {
      onFileDrop?.(result.draggableId, result.destination.droppableId);
    } catch (err) {
      setError({
        message: `Failed to move file: ${err.message}`,
        severity: 'error',
      });
    }
  };

  const filterNodes = (node: FileNode, term: string): FileNode | null => {
    if (node.name.toLowerCase().includes(term.toLowerCase())) {
      return node;
    }

    if (node.children) {
      const filteredChildren = node.children
        .map(child => filterNodes(child, term))
        .filter((child): child is FileNode => child !== null);

      if (filteredChildren.length > 0) {
        return { ...node, children: filteredChildren };
      }
    }

    return null;
  };

  const renderFileTree = (node: FileNode) => {
    const isExpanded = expandedFolders.has(node.path);

    return (
      <Draggable key={node.id} draggableId={node.id} index={0}>
        {provided => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            onContextMenu={e => handleContextMenu(e, node)}
          >
            {node.type === 'file' ? (
              <div className={styles['file-item']} onClick={() => onFileSelect?.(node.path)}>
                <FiFile className={styles.icon} />
                <span>{node.name}</span>
              </div>
            ) : (
              <Droppable droppableId={node.id}>
                {provided => (
                  <div ref={provided.innerRef} {...provided.droppableProps}>
                    <div className={styles['folder-item']} onClick={() => toggleFolder(node.path)}>
                      {isExpanded ? (
                        <FiChevronDown className={styles.icon} />
                      ) : (
                        <FiChevronRight className={styles.icon} />
                      )}
                      <FiFolder className={styles.icon} />
                      <span>{node.name}</span>
                    </div>
                    {isExpanded && node.children && (
                      <div className={styles['folder-contents']}>
                        {node.children.map(child => renderFileTree(child))}
                      </div>
                    )}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            )}
          </div>
        )}
      </Draggable>
    );
  };

  const filteredRoot = searchTerm ? filterNodes(rootFolder, searchTerm) || rootFolder : rootFolder;

  return (
    <div className={styles['project-explorer']}>
      <div className={styles['explorer-header']}>
        <h2 className={styles.title}>Project Files</h2>
        <TextField
          size="small"
          placeholder="Search files..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <FiSearch />,
          }}
          className={styles['search-input']}
        />
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className={styles['file-tree']}>{renderFileTree(filteredRoot)}</div>
      </DragDropContext>

      <Menu
        open={!!contextMenu}
        onClose={handleContextMenuClose}
        anchorReference="anchorPosition"
        anchorPosition={
          contextMenu ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined
        }
      >
        {contextMenu?.node?.type === 'folder' && (
          <>
            <MenuItem onClick={() => handleNewItem('file', contextMenu.node!.path)}>
              <FiPlus className={styles.menuIcon} /> New File
            </MenuItem>
            <MenuItem onClick={() => handleNewItem('folder', contextMenu.node!.path)}>
              <FiPlus className={styles.menuIcon} /> New Folder
            </MenuItem>
          </>
        )}
        <MenuItem onClick={() => handleRename(contextMenu!.node!)}>
          <FiEdit2 className={styles.menuIcon} /> Rename
        </MenuItem>
        <MenuItem onClick={() => handleDelete(contextMenu!.node!)}>
          <FiTrash2 className={styles.menuIcon} /> Delete
        </MenuItem>
      </Menu>

      <Dialog open={!!newItemDialog} onClose={() => setNewItemDialog(null)}>
        <DialogTitle>
          New {newItemDialog?.type.charAt(0).toUpperCase() + newItemDialog?.type.slice(1)}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Name"
            fullWidth
            onKeyPress={e => {
              if (e.key === 'Enter') {
                handleNewItemSubmit((e.target as HTMLInputElement).value);
              }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewItemDialog(null)}>Cancel</Button>
          <Button
            onClick={e =>
              handleNewItemSubmit(
                (e.currentTarget.parentElement?.querySelector('input') as HTMLInputElement).value
              )
            }
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={renameDialog.open} onClose={() => setRenameDialog({ open: false, node: null })}>
        <DialogTitle>Rename</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="New name"
            fullWidth
            defaultValue={renameDialog.node?.name}
            onKeyPress={e => {
              if (e.key === 'Enter') {
                handleRenameSubmit((e.target as HTMLInputElement).value);
              }
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRenameDialog({ open: false, node: null })}>Cancel</Button>
          <Button
            onClick={e =>
              handleRenameSubmit(
                (e.currentTarget.parentElement?.querySelector('input') as HTMLInputElement).value
              )
            }
          >
            Rename
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!error} autoHideDuration={6000} onClose={() => setError(null)}>
        <Alert onClose={() => setError(null)} severity={error?.severity || 'error'}>
          {error?.message}
        </Alert>
      </Snackbar>
    </div>
  );
};
