import React, { useState, useEffect } from 'react';
import { 
  progressTracking,
  ProgressItem,
  ProgressStatus,
  ProgressFilter,
  ProgressSort,
  ProgressUpdate
} from '@/components/progress/services/progressTrackingService';
import '@/components/progress/ProgressTracking.css';

interface ProgressTrackingProps {
  onItemUpdate?: (item: ProgressItem) => void;
}

export const ProgressTracking = ({ onItemUpdate }: ProgressTrackingProps): React.ReactElement => {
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
    direction: 'desc'
  });
  const [newItem, setNewItem] = useState({
    title: '',
    description: '',
    tags: [] as string[],
  });
  const [error, setError] = useState<string | null>(null);

  // Load items and statistics
  const loadData = () => {
    try {
      const filteredItems = progressTracking.getItems(filter, sort);
      setItems(filteredItems);
      setStatistics(progressTracking.getStatistics());
      setError(null);
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : 'Failed to load items'}`);
    }
  };

  useEffect(() => {
    loadData();
  }, [filter, sort]);

  // Create new item
  const handleCreateItem = () => {
    if (!newItem.title.trim()) {
      setError('Please enter a title');
      return;
    }

    try {
      const item = progressTracking.createItem({
        ...newItem,
        status: 'pending',
        progress: 0,
        dependencies: []
      });
      setNewItem({ title: '', description: '', tags: [] });
      loadData();
      onItemUpdate?.(item);
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : 'Failed to create item'}`);
    }
  };

  // Update item
  const handleUpdateItem = (id: string, update: ProgressUpdate) => {
    try {
      const updatedItem = progressTracking.updateItem(id, update);
      loadData();
      onItemUpdate?.(updatedItem);
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : 'Failed to update item'}`);
    }
  };

  // Delete item
  const handleDeleteItem = (id: string) => {
    try {
      progressTracking.deleteItem(id);
      loadData();
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : 'Failed to delete item'}`);
    }
  };

  // Update filter
  const handleFilterChange = (updates: Partial<ProgressFilter>) => {
    setFilter((prev: ProgressFilter) => ({ ...prev, ...updates }));
  };

  // Update sort
  const handleSortChange = (field: keyof ProgressItem) => {
    setSort((prev: ProgressSort) => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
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

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="new-item-form">
        <input
          type="text"
          placeholder="Title"
          value={newItem.title}
          onChange={e => setNewItem((prev: typeof newItem) => ({ ...prev, title: e.target.value }))}
        />
        <input
          type="text"
          placeholder="Description"
          value={newItem.description}
          onChange={e => setNewItem((prev: typeof newItem) => ({ ...prev, description: e.target.value }))}
        />
        <input
          type="text"
          placeholder="Tags (comma-separated)"
          value={newItem.tags.join(', ')}
          onChange={e => setNewItem((prev: typeof newItem) => ({
            ...prev,
            tags: e.target.value.split(',').map((tag: string) => tag.trim()).filter(Boolean)
          }))}
        />
        <button onClick={handleCreateItem}>Create Item</button>
      </div>

      <div className="filters">
        <select
          value={filter.status?.[0] || ''}
          onChange={e => handleFilterChange({ status: e.target.value ? [e.target.value as ProgressStatus] : undefined })}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <input
          type="text"
          placeholder="Search..."
          value={filter.searchQuery || ''}
          onChange={e => handleFilterChange({ searchQuery: e.target.value || undefined })}
        />
      </div>

      <div className="items-list">
        {items.map((item: ProgressItem) => (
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
                onChange={e => handleUpdateItem(item.id, {
                  status: e.target.value as ProgressStatus
                })}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="blocked">Blocked</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <input
                type="range"
                min="0"
                max="100"
                value={item.progress * 100}
                onChange={e => handleUpdateItem(item.id, {
                  progress: Number(e.target.value) / 100
                })}
              />

              {item.tags.length > 0 && (
                <div className="item-tags">
                  {item.tags.map((tag: string) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="item-dates">
                <span>Created: {new Date(item.createdAt).toLocaleDateString()}</span>
                {item.dueDate && (
                  <span className={item.dueDate < Date.now() ? 'overdue' : ''}>
                    Due: {new Date(item.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}; 
