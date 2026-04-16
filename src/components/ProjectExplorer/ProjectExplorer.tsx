import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Edit2,
  File,
  FilePlus,
  Folder,
  FolderPlus,
  Search,
  Trash2,
} from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { useClickAway } from 'react-use';

interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
  parentId?: string;
  path: string;
  createdAt: string;
  updatedAt: string;
}

interface ProjectExplorerProps {
  files: FileNode[];
  onFileSelect: (file: FileNode) => void;
  onFileCreate: (parentId: string | undefined, type: 'file' | 'folder') => void;
  onFileDelete: (fileId: string) => void;
  onFileMove: (fileId: string, newParentId: string | undefined) => void;
  onFileRename: (fileId: string, newName: string) => void;
  className?: string;
}

interface FileItemProps {
  file: FileNode;
  level: number;
  onSelect: (file: FileNode) => void;
  onContextMenu: (file: FileNode, event: React.MouseEvent) => void;
  isExpanded: boolean;
  onToggle: (fileId: string) => void;
}

const FileItem: React.FC<FileItemProps> = ({
  file,
  level,
  onSelect,
  onContextMenu,
  isExpanded,
  onToggle,
}) => {
  const Icon = file.type === 'folder' ? Folder : File;
  const ChevronIcon = isExpanded ? ChevronDown : ChevronRight;

  return (
    <div
      className={`flex items-center px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer select-none`}
      style={{ paddingLeft: `${level * 16 + 8}px` }}
      onClick={() => onSelect(file)}
      onContextMenu={e => {
        e.preventDefault();
        onContextMenu(file, e);
      }}
    >
      {file.type === 'folder' && (
        <button
          onClick={e => {
            e.stopPropagation();
            onToggle(file.id);
          }}
          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
        >
          <ChevronIcon className="w-4 h-4 text-gray-500" />
        </button>
      )}
      <Icon
        className={`w-4 h-4 ${file.type === 'folder' ? 'text-yellow-500' : 'text-blue-500'} mx-2`}
      />
      <span className="text-sm text-gray-700 dark:text-gray-300">{file.name}</span>
    </div>
  );
};

const ProjectExplorer: React.FC<ProjectExplorerProps> = ({
  files,
  onFileSelect,
  onFileCreate,
  onFileDelete,
  onFileMove,
  onFileRename,
  className = '',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [contextMenu, setContextMenu] = useState<{
    file: FileNode;
    x: number;
    y: number;
  } | null>(null);
  const [renamingFile, setRenamingFile] = useState<string | null>(null);
  const [newFileName, setNewFileName] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const contextMenuRef = React.useRef<HTMLDivElement>(null);
  useClickAway(contextMenuRef, () => setContextMenu(null));

  const toggleFolder = useCallback((folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id) {
        const activeFile = files.find(f => f.id === active.id);
        const overFile = files.find(f => f.id === over.id);
        if (activeFile && overFile && overFile.type === 'folder') {
          onFileMove(activeFile.id, overFile.id);
        }
      }
    },
    [files, onFileMove]
  );

  const handleContextMenu = useCallback((file: FileNode, event: React.MouseEvent) => {
    event.preventDefault();
    setContextMenu({
      file,
      x: event.clientX,
      y: event.clientY,
    });
  }, []);

  const startRenaming = useCallback((file: FileNode) => {
    setRenamingFile(file.id);
    setNewFileName(file.name);
    setContextMenu(null);
  }, []);

  const handleRename = useCallback(
    (fileId: string) => {
      if (newFileName.trim()) {
        onFileRename(fileId, newFileName.trim());
        setRenamingFile(null);
        setNewFileName('');
      }
    },
    [newFileName, onFileRename]
  );

  const filteredFiles = useMemo(() => {
    if (!searchQuery) {
      return files;
    }
    return files.filter(file => file.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [files, searchQuery]);

  return (
    <div className={`flex flex-col h-full bg-white dark:bg-gray-900 ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center gap-2 p-2 border-b border-gray-200 dark:border-gray-700">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-4 py-1 text-sm bg-gray-100 dark:bg-gray-800 border-0 rounded focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
        <button
          onClick={() => onFileCreate(undefined, 'folder')}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          title="New Folder"
        >
          <FolderPlus className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
        <button
          onClick={() => onFileCreate(undefined, 'file')}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          title="New File"
        >
          <FilePlus className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* File Tree */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="flex-1 overflow-auto">
          <SortableContext items={files.map(f => f.id)} strategy={verticalListSortingStrategy}>
            {filteredFiles.map(file => (
              <FileItem
                key={file.id}
                file={file}
                level={0}
                onSelect={onFileSelect}
                onContextMenu={handleContextMenu}
                isExpanded={expandedFolders.has(file.id)}
                onToggle={toggleFolder}
              />
            ))}
          </SortableContext>
        </div>
      </DndContext>

      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            ref={contextMenuRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed z-50 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1"
            style={{ left: contextMenu.x, top: contextMenu.y }}
          >
            <button
              onClick={() => startRenaming(contextMenu.file)}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Edit2 className="w-4 h-4" />
              Rename
            </button>
            {contextMenu.file.type === 'folder' && (
              <>
                <button
                  onClick={() => onFileCreate(contextMenu.file.id, 'file')}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <FilePlus className="w-4 h-4" />
                  New File
                </button>
                <button
                  onClick={() => onFileCreate(contextMenu.file.id, 'folder')}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <FolderPlus className="w-4 h-4" />
                  New Folder
                </button>
              </>
            )}
            <button
              onClick={() => {
                navigator.clipboard.writeText(contextMenu.file.path);
                setContextMenu(null);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <Copy className="w-4 h-4" />
              Copy Path
            </button>
            <div className="my-1 border-t border-gray-200 dark:border-gray-700" />
            <button
              onClick={() => {
                onFileDelete(contextMenu.file.id);
                setContextMenu(null);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rename Dialog */}
      <AnimatePresence>
        {renamingFile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 w-96"
            >
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                Rename Item
              </h3>
              <input
                type="text"
                value={newFileName}
                onChange={e => setNewFileName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded focus:ring-2 focus:ring-blue-500"
                autoFocus
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    handleRename(renamingFile);
                  } else if (e.key === 'Escape') {
                    setRenamingFile(null);
                    setNewFileName('');
                  }
                }}
              />
              <div className="flex justify-end gap-2 mt-4">
                <button
                  onClick={() => {
                    setRenamingFile(null);
                    setNewFileName('');
                  }}
                  className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleRename(renamingFile)}
                  className="px-4 py-2 text-sm text-white bg-blue-500 hover:bg-blue-600 rounded"
                >
                  Rename
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectExplorer;
