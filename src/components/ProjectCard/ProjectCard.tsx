import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Archive,
  Clock,
  Edit,
  MoreHorizontal,
  Share,
  Star,
  Trash,
  Users,
} from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { usePopper } from 'react-popper';
import { useClickAway } from 'react-use';

interface Collaborator {
  id: string;
  name: string;
  avatar: string;
  role: 'owner' | 'editor' | 'viewer';
  status: 'online' | 'offline' | 'away';
}

interface ProjectStats {
  wordCount: number;
  lastEdited: string;
  totalEdits: number;
  timeSpent: number;
}

export interface ProjectCardProps {
  id: string;
  name: string;
  description: string;
  tags: string[];
  progress: number;
  collaborators: Collaborator[];
  stats: ProjectStats;
  isFavorite?: boolean;
  isArchived?: boolean;
  onAction: (action: string, projectId: string) => void;
  onCollaboratorClick?: (collaboratorId: string) => void;
  className?: string;
}

interface QuickActionProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  color?: string;
}

const QuickAction: React.FC<QuickActionProps> = ({
  icon,
  label,
  onClick,
  color = 'text-gray-600',
}) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-2 text-sm ${color} hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const CollaboratorAvatar: React.FC<{ collaborator: Collaborator }> = ({ collaborator }) => (
  <div className="relative">
    <img
      src={collaborator.avatar}
      alt={collaborator.name}
      className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-800"
    />
    <span
      className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-gray-800 ${
        collaborator.status === 'online'
          ? 'bg-green-500'
          : collaborator.status === 'away'
          ? 'bg-yellow-500'
          : 'bg-gray-500'
      }`}
    />
  </div>
);

const StatsDisplay: React.FC<{ stats: ProjectStats }> = ({ stats }) => (
  <div className="grid grid-cols-2 gap-4 mt-4">
    <div className="flex flex-col items-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <Activity className="w-4 h-4 text-blue-500 mb-1" />
      <span className="text-sm font-medium">{stats.wordCount}</span>
      <span className="text-xs text-gray-500">Words</span>
    </div>
    <div className="flex flex-col items-center p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <Clock className="w-4 h-4 text-green-500 mb-1" />
      <span className="text-sm font-medium">{Math.round(stats.timeSpent / 60)}h</span>
      <span className="text-xs text-gray-500">Time Spent</span>
    </div>
  </div>
);

const ProjectCard: React.FC<ProjectCardProps> = ({
  id,
  name,
  description,
  tags,
  progress,
  collaborators,
  stats,
  isFavorite,
  isArchived,
  onAction,
  onCollaboratorClick,
  className = '',
}) => {
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [referenceElement, setReferenceElement] = useState<HTMLButtonElement | null>(null);
  const [popperElement, setPopperElement] = useState<HTMLDivElement | null>(null);

  const { styles, attributes } = usePopper(referenceElement, popperElement, {
    placement: 'bottom-end',
    modifiers: [{ name: 'offset', options: { offset: [0, 8] } }],
  });

  const {
    attributes: dragAttributes,
    listeners,
    setNodeRef,
    transform,
  } = useDraggable({
    id,
    data: { type: 'project' },
  });

  const contextMenuRef = React.useRef<HTMLDivElement>(null);
  useClickAway(contextMenuRef, () => setShowContextMenu(false));

  const handleAction = useCallback(
    (action: string) => {
      onAction(action, id);
      setShowContextMenu(false);
    },
    [id, onAction]
  );

  const style = transform
    ? {
        transform: CSS.Transform.toString(transform),
        transition: 'transform 0.2s ease',
      }
    : undefined;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...dragAttributes}
      {...listeners}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`relative flex flex-col p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow ${
        isArchived ? 'opacity-75' : ''
      } ${className}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
            {description}
          </p>
        </div>
        <button
          ref={setReferenceElement}
          onClick={() => setShowContextMenu(!showContextMenu)}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
        >
          <MoreHorizontal className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {tags.map(tag => (
          <span
            key={tag}
            className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
          <span className="text-sm text-gray-500 dark:text-gray-400">{progress}%</span>
        </div>
        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Collaborators */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex -space-x-2">
          {collaborators.slice(0, 3).map(collaborator => (
            <button
              key={collaborator.id}
              onClick={() => onCollaboratorClick?.(collaborator.id)}
              className="transition-transform hover:scale-110 focus:scale-110"
            >
              <CollaboratorAvatar collaborator={collaborator} />
            </button>
          ))}
          {collaborators.length > 3 && (
            <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-sm font-medium text-gray-600 dark:text-gray-300 border-2 border-white dark:border-gray-800">
              +{collaborators.length - 3}
            </div>
          )}
        </div>
        <button
          onClick={() => handleAction('share')}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
        >
          <Share className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Stats */}
      <StatsDisplay stats={stats} />

      {/* Context Menu */}
      <AnimatePresence>
        {showContextMenu && (
          <div
            ref={contextMenuRef}
            className="absolute z-50"
            style={styles.popper}
            {...attributes.popper}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1"
            >
              <QuickAction
                icon={<Edit className="w-4 h-4" />}
                label="Edit"
                onClick={() => handleAction('edit')}
              />
              <QuickAction
                icon={<Star className="w-4 h-4" />}
                label={isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                onClick={() => handleAction('toggle-favorite')}
                color={isFavorite ? 'text-yellow-500' : 'text-gray-600'}
              />
              <QuickAction
                icon={<Archive className="w-4 h-4" />}
                label={isArchived ? 'Unarchive' : 'Archive'}
                onClick={() => handleAction('toggle-archive')}
              />
              <QuickAction
                icon={<Users className="w-4 h-4" />}
                label="Manage Access"
                onClick={() => handleAction('manage-access')}
              />
              <div className="my-1 border-t border-gray-200 dark:border-gray-700" />
              <QuickAction
                icon={<Trash className="w-4 h-4" />}
                label="Delete"
                onClick={() => handleAction('delete')}
                color="text-red-500"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ProjectCard;
