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
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Check, Grip, Search, SortAsc, SortDesc } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  progress: number;
  tags: string[];
}

interface ProjectListProps {
  projects: Project[];
  onProjectSelect: (id: string) => void;
  onProjectsReorder: (projects: Project[]) => void;
  onBulkAction?: (action: string, projectIds: string[]) => void;
  className?: string;
}

type SortField = 'name' | 'createdAt' | 'updatedAt' | 'progress';
type SortDirection = 'asc' | 'desc';

interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

const ProjectListItem: React.FC<{
  project: Project;
  isSelected: boolean;
  onSelect: (id: string) => void;
}> = ({ project, isSelected, onSelect }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: project.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg mb-2 ${
        isSelected ? 'ring-2 ring-blue-500' : ''
      }`}
      {...attributes}
    >
      <div {...listeners} className="cursor-grab mr-3">
        <Grip className="w-4 h-4 text-gray-400" />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">{project.name}</h3>
          <button
            onClick={() => onSelect(project.id)}
            className={`p-1 rounded-full transition-colors ${
              isSelected
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
            }`}
          >
            <Check className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{project.description}</p>
        <div className="mt-3">
          <div className="relative w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              className="absolute left-0 top-0 h-full bg-blue-500 transition-all duration-300"
              style={{ width: `${project.progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <div className="flex gap-2">
              {project.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">{project.progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProjectList: React.FC<ProjectListProps> = ({
  projects,
  onProjectSelect,
  onProjectsReorder,
  onBulkAction,
  className = '',
}) => {
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig[]>([
    { field: 'updatedAt', direction: 'desc' },
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Virtual list setup
  const parentRef = React.useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: projects.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
    overscan: 5,
  });

  // Filtering and sorting logic
  const filteredAndSortedProjects = useMemo(() => {
    let result = [...projects];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        project =>
          project.name.toLowerCase().includes(query) ||
          project.description.toLowerCase().includes(query) ||
          project.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    // Apply multi-field sorting
    result.sort((a, b) => {
      for (const { field, direction } of sortConfig) {
        const aValue = a[field];
        const bValue = b[field];

        if (aValue !== bValue) {
          return direction === 'asc' ? (aValue > bValue ? 1 : -1) : aValue < bValue ? 1 : -1;
        }
      }
      return 0;
    });

    return result;
  }, [projects, searchQuery, sortConfig]);

  const toggleSort = useCallback((field: SortField) => {
    setSortConfig(current => {
      const configIndex = current.findIndex(config => config.field === field);

      if (configIndex === -1) {
        return [...current, { field, direction: 'asc' }];
      }

      const newConfig = [...current];
      if (newConfig[configIndex].direction === 'asc') {
        newConfig[configIndex].direction = 'desc';
      } else {
        newConfig.splice(configIndex, 1);
      }

      return newConfig;
    });
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id) {
        const oldIndex = projects.findIndex(p => p.id === active.id);
        const newIndex = projects.findIndex(p => p.id === over.id);

        const newProjects = [...projects];
        const [removed] = newProjects.splice(oldIndex, 1);
        newProjects.splice(newIndex, 0, removed);

        onProjectsReorder(newProjects);
      }
    },
    [projects, onProjectsReorder]
  );

  const toggleProjectSelection = useCallback((id: string) => {
    setSelectedProjects(current => {
      const newSelection = new Set(current);
      if (newSelection.has(id)) {
        newSelection.delete(id);
      } else {
        newSelection.add(id);
      }
      return newSelection;
    });
  }, []);

  const handleBulkAction = useCallback(
    (action: string) => {
      if (onBulkAction && selectedProjects.size > 0) {
        onBulkAction(action, Array.from(selectedProjects));
      }
    },
    [onBulkAction, selectedProjects]
  );

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <div className="flex items-center gap-4 mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Search projects..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
        <div className="flex items-center gap-2">
          {['name', 'createdAt', 'updatedAt', 'progress'].map(field => (
            <button
              key={field}
              onClick={() => toggleSort(field as SortField)}
              className="flex items-center gap-1 px-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              {field}
              {sortConfig.find(config => config.field === field)?.direction === 'asc' ? (
                <SortAsc className="w-4 h-4" />
              ) : sortConfig.find(config => config.field === field)?.direction === 'desc' ? (
                <SortDesc className="w-4 h-4" />
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {selectedProjects.size > 0 && (
        <div className="flex items-center gap-2 mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <span className="text-sm text-blue-600 dark:text-blue-400">
            {selectedProjects.size} projects selected
          </span>
          <div className="flex-1" />
          <button
            onClick={() => handleBulkAction('delete')}
            className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded-lg"
          >
            Delete
          </button>
          <button
            onClick={() => handleBulkAction('archive')}
            className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg"
          >
            Archive
          </button>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div
          ref={parentRef}
          className="flex-1 overflow-auto"
          style={{ height: '100%', width: '100%' }}
        >
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            <SortableContext
              items={filteredAndSortedProjects.map(p => p.id)}
              strategy={verticalListSortingStrategy}
            >
              {virtualizer.getVirtualItems().map(virtualRow => {
                const project = filteredAndSortedProjects[virtualRow.index];
                return (
                  <div
                    key={project.id}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: `${virtualRow.size}px`,
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                  >
                    <ProjectListItem
                      project={project}
                      isSelected={selectedProjects.has(project.id)}
                      onSelect={toggleProjectSelection}
                    />
                  </div>
                );
              })}
            </SortableContext>
          </div>
        </div>
      </DndContext>
    </div>
  );
};

export default ProjectList;
