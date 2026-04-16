import React, { useEffect, useState } from 'react';
import { Priority } from '@/features/progress/components/types/common';
import { useProgress } from '@/features/progress/components/hooks/useProgress';
import {
  ProgressFilter,
  ProgressItem,
  ProgressSort,
  ProgressStatus,
} from '@/features/progress/components/types';

interface ProgressTrackingProps {
  onItemUpdate?: (item: ProgressItem) => void;
}

export const ProgressTracking: React.FC<ProgressTrackingProps> = ({
  onItemUpdate,
}) => {
  const [items, setItems] = useState<ProgressItem[]>([]);
  const [statistics, setStatistics] = useState<{
    total: number;
    byStatus: Record<ProgressStatus, number>;
    averageProgress: number;
    overdue: number;
  } | null>(null);
  const [filter, setFilter] = useState<ProgressFilter>({});
  const [sort, setSort] = useState<ProgressSort>({
    field: 'updatedAt',
    direction: 'desc',
  });
  const [newItem, setNewItem] = useState({
    title: '',
    description: '',
    tags: [] as string[],
    priority: Priority.MEDIUM,
  });
  const [error, setError] = useState<string | null>(null);

  const { state, actions, progressTracker } = useProgress();

  // Load items and statistics
  const loadData = () => {
    try {
      setItems(state.items);
      setStatistics(progressTracker.getStatistics());
      setError(null);
    } catch (err) {
      setError(
        `Error: ${err instanceof Error ? err.message : 'Failed to load items'}`
      );
    }
  };

  useEffect(() => {
    loadData();
  }, [state.items, filter, sort]);

  // Create new item
  const handleCreateItem = () => {
    if (!newItem.title.trim()) {
      setError('Please enter a title');
      return;
    }

    try {
      actions.addItem({
        ...newItem,
        status: 'pending',
        progress: 0,
        dependencies: [],
      });
      setNewItem({
        title: '',
        description: '',
        tags: [],
        priority: Priority.MEDIUM,
      });
      onItemUpdate?.(state.items[state.items.length - 1]);
    } catch (err) {
      setError(
        `Error: ${err instanceof Error ? err.message : 'Failed to create item'}`
      );
    }
  };

  // Update item
  const handleUpdateItem = (id: string, update: Partial<ProgressItem>) => {
    try {
      actions.updateItem(id, update);
      const updatedItem = state.items.find(item => item.id === id);
      if (updatedItem) {
        onItemUpdate?.(updatedItem);
      }
    } catch (err) {
      setError(
        `Error: ${err instanceof Error ? err.message : 'Failed to update item'}`
      );
    }
  };

  // Delete item
  const handleDeleteItem = (id: string) => {
    try {
      actions.deleteItem(id);
    } catch (err) {
      setError(
        `Error: ${err instanceof Error ? err.message : 'Failed to delete item'}`
      );
    }
  };

  // Update filter
  const handleFilterChange = (updates: Partial<ProgressFilter>) => {
    actions.setFilters({ ...filter, ...updates });
  };

  // Update sort
  const handleSortChange = (field: keyof ProgressItem) => {
    actions.setSort({
      field,
      direction:
        sort.field === field && sort.direction === 'asc' ? 'desc' : 'asc',
    });
  };

  return (
    <div className="progress-tracking">
      <div className="progress-header">
        <h2>Progress Tracking</h2>
        {statistics && (
          <div className="statistics">
            <div className="stat-item">
              <label>Total Items</label>
              <span>{statistics.total}</span>
            </div>
            <div className="stat-item">
              <label>Average Progress</label>
              <span>{(statistics.averageProgress * 100).toFixed(1)}%</span>
            </div>
            <div className="stat-item">
              <label>Overdue</label>
              <span className={statistics.overdue > 0 ? 'overdue' : ''}>
                {statistics.overdue}
              </span>
            </div>
          </div>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="new-item-form">
        <input
          type="text"
          placeholder="Title"
          value={newItem.title}
          onChange={e =>
            setNewItem(prev => ({ ...prev, title: e.target.value }))
          }
        />
        <input
          type="text"
          placeholder="Description"
          value={newItem.description}
          onChange={e =>
            setNewItem(prev => ({ ...prev, description: e.target.value }))
          }
        />
        <input
          type="text"
          placeholder="Tags (comma-separated)"
          value={newItem.tags.join(', ')}
          onChange={e =>
            setNewItem(prev => ({
              ...prev,
              tags: e.target.value
                .split(',')
                .map(tag => tag.trim())
                .filter(Boolean),
            }))
          }
        />
        <select
          value={newItem.priority}
          onChange={e =>
            setNewItem(prev => ({
              ...prev,
              priority: e.target.value as Priority,
            }))
          }
        >
          <option value={Priority.LOW}>Low Priority</option>
          <option value={Priority.MEDIUM}>Medium Priority</option>
          <option value={Priority.HIGH}>High Priority</option>
        </select>
        <button onClick={handleCreateItem}>Create Item</button>
      </div>

      <div className="filters">
        <select
          value={filter.status?.[0] || ''}
          onChange={e =>
            handleFilterChange({
              status: e.target.value
                ? [e.target.value as ProgressStatus]
                : undefined,
            })
          }
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <select
          value={filter.priority?.[0] || ''}
          onChange={e =>
            handleFilterChange({
              priority: e.target.value
                ? [e.target.value as Priority]
                : undefined,
            })
          }
        >
          <option value="">All Priorities</option>
          <option value={Priority.LOW}>Low Priority</option>
          <option value={Priority.MEDIUM}>Medium Priority</option>
          <option value={Priority.HIGH}>High Priority</option>
        </select>

        <input
          type="text"
          placeholder="Search..."
          value={filter.searchQuery || ''}
          onChange={e =>
            handleFilterChange({ searchQuery: e.target.value || undefined })
          }
        />
      </div>

      <div className="items-list">
        {items.map(item => (
          <div key={item.id} className={`item-card status-${item.status}`}>
            <div className="item-header">
              <h3>{item.title}</h3>
              <div className="item-actions">
                <button
                  className="delete-button"
                  onClick={() => handleDeleteItem(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>

            <p className="item-description">{item.description}</p>

            <div className="item-progress">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${item.progress * 100}%` }}
                />
              </div>
              <span>{(item.progress * 100).toFixed(1)}%</span>
            </div>

            <div className="item-meta">
              <select
                value={item.status}
                onChange={e =>
                  handleUpdateItem(item.id, {
                    status: e.target.value as ProgressStatus,
                  })
                }
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="blocked">Blocked</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <select
                value={item.priority}
                onChange={e =>
                  handleUpdateItem(item.id, {
                    priority: e.target.value as Priority,
                  })
                }
              >
                <option value={Priority.LOW}>Low Priority</option>
                <option value={Priority.MEDIUM}>Medium Priority</option>
                <option value={Priority.HIGH}>High Priority</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
