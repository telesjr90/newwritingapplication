import React, { useEffect, useState } from 'react';
import { Citation, ResearchItem, ResearchManager } from '@/components/advanced/services/features/research/researchIntegration';

interface ResearchPanelProps {
  documentId: string;
  onInsertCitation: (citation: Citation) => void;
}

export const ResearchPanel: React.FC<ResearchPanelProps> = ({
  documentId,
  onInsertCitation
}) => {
  const [items, setItems] = useState<ResearchItem[]>([]);
  const [citations, setCitations] = useState<Citation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newItem, setNewItem] = useState({
    title: '',
    content: '',
    source: '',
    url: '',
    tags: '',
    notes: ''
  });
  const [citationFormat, setCitationFormat] = useState<Citation['format']>('APA');

  const researchManager = ResearchManager.getInstance();

  useEffect(() => {
    loadResearchItems();
    loadCitations();
  }, [documentId]);

  const loadResearchItems = () => {
    const allItems = researchManager.getAllResearchItems();
    setItems(allItems);
  };

  const loadCitations = () => {
    const documentCitations = researchManager.getCitationsForDocument(documentId);
    setCitations(documentCitations);
  };

  const handleAddItem = () => {
    try {
      const tags = newItem.tags.split(',').map(tag => tag.trim()).filter(Boolean);

      const item = researchManager.addResearchItem({
        title: newItem.title,
        content: newItem.content,
        source: newItem.source,
        url: newItem.url || undefined,
        tags,
        notes: newItem.notes
      });

      setItems([item, ...items]);
      setNewItem({
        title: '',
        content: '',
        source: '',
        url: '',
        tags: '',
        notes: ''
      });
    } catch (error) {
      console.error('Error adding research item:', error);
    }
  };

  const handleDeleteItem = (itemId: string) => {
    try {
      researchManager.deleteResearchItem(itemId);
      setItems(items.filter(item => item.id !== itemId));
    } catch (error) {
      console.error('Error deleting research item:', error);
    }
  };

  const handleInsertCitation = (item: ResearchItem) => {
    try {
      const citationText = researchManager.formatCitation(item, citationFormat);
      const citation = researchManager.addCitation({
        researchItemId: item.id,
        documentId,
        location: {
          start: 0, // This should be the current cursor position
          end: 0
        },
        format: citationFormat,
        text: citationText
      });

      setCitations([...citations, citation]);
      onInsertCitation(citation);
    } catch (error) {
      console.error('Error inserting citation:', error);
    }
  };

  const handleSearch = () => {
    if (!searchQuery && selectedTags.length === 0) {
      loadResearchItems();
      return;
    }

    let filteredItems = items;

    if (searchQuery) {
      filteredItems = researchManager.searchResearchItems(searchQuery);
    }

    if (selectedTags.length > 0) {
      filteredItems = researchManager.filterResearchItemsByTags(selectedTags);
    }

    setItems(filteredItems);
  };

  const getAllTags = () => {
    const tagSet = new Set<string>();
    items.forEach(item => {
      item.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet);
  };

  return (
    <div className="research-panel">
      <div className="research-header">
        <h3>Research</h3>
        <div className="citation-format">
          <select
            value={citationFormat}
            onChange={e => setCitationFormat(e.target.value as Citation['format'])}
          >
            <option value="APA">APA</option>
            <option value="MLA">MLA</option>
            <option value="Chicago">Chicago</option>
          </select>
        </div>
      </div>

      <div className="research-search">
        <input
          type="text"
          placeholder="Search research items..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onKeyUp={e => e.key === 'Enter' && handleSearch()}
        />
        <div className="tag-filters">
          {getAllTags().map(tag => (
            <label key={tag} className="tag-filter">
              <input
                type="checkbox"
                checked={selectedTags.includes(tag)}
                onChange={e => {
                  setSelectedTags(
                    e.target.checked
                      ? [...selectedTags, tag]
                      : selectedTags.filter(t => t !== tag)
                  );
                }}
              />
              {tag}
            </label>
          ))}
        </div>
      </div>

      <div className="research-items">
        {items.map(item => (
          <div key={item.id} className="research-item">
            <div className="item-header">
              <h4>{item.title}</h4>
              <div className="item-actions">
                <button
                  className="secondary-button"
                  onClick={() => handleInsertCitation(item)}
                >
                  Cite
                </button>
                <button
                  className="icon-button danger"
                  onClick={() => handleDeleteItem(item.id)}
                  title="Delete"
                >
                  ×
                </button>
              </div>
            </div>
            <div className="item-content">
              <p>{item.content}</p>
              <div className="item-source">
                Source: {item.source}
                {item.url && (
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    Link
                  </a>
                )}
              </div>
              {item.tags.length > 0 && (
                <div className="item-tags">
                  {item.tags.map(tag => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {item.notes && (
                <div className="item-notes">
                  <strong>Notes:</strong>
                  <p>{item.notes}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="add-research">
        <h4>Add Research Item</h4>
        <div className="form-group">
          <input
            type="text"
            placeholder="Title"
            value={newItem.title}
            onChange={e => setNewItem({ ...newItem, title: e.target.value })}
          />
        </div>
        <div className="form-group">
          <textarea
            placeholder="Content"
            value={newItem.content}
            onChange={e => setNewItem({ ...newItem, content: e.target.value })}
            rows={3}
          />
        </div>
        <div className="form-group">
          <input
            type="text"
            placeholder="Source"
            value={newItem.source}
            onChange={e => setNewItem({ ...newItem, source: e.target.value })}
          />
        </div>
        <div className="form-group">
          <input
            type="url"
            placeholder="URL (optional)"
            value={newItem.url}
            onChange={e => setNewItem({ ...newItem, url: e.target.value })}
          />
        </div>
        <div className="form-group">
          <input
            type="text"
            placeholder="Tags (comma-separated)"
            value={newItem.tags}
            onChange={e => setNewItem({ ...newItem, tags: e.target.value })}
          />
        </div>
        <div className="form-group">
          <textarea
            placeholder="Notes (optional)"
            value={newItem.notes}
            onChange={e => setNewItem({ ...newItem, notes: e.target.value })}
            rows={2}
          />
        </div>
        <button
          className="primary-button"
          onClick={handleAddItem}
          disabled={!newItem.title || !newItem.content || !newItem.source}
        >
          Add Item
        </button>
      </div>
    </div>
  );
};

// Add styles to the existing project.css file
const styles = `
.research-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 1rem;
}

.research-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.research-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 500;
}

.citation-format select {
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background-color: var(--bg-secondary);
  color: var(--text-primary);
}

.research-search {
  margin-bottom: 1rem;
}

.research-search input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background-color: var(--bg-secondary);
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.tag-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag-filter {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.875rem;
  cursor: pointer;
  user-select: none;
}

.research-items {
  flex: 1;
  overflow-y: auto;
  margin-bottom: 1rem;
}

.research-item {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.item-header h4 {
  margin: 0;
  font-size: 1rem;
  font-weight: 500;
}

.item-actions {
  display: flex;
  gap: 0.5rem;
}

.item-content {
  font-size: 0.875rem;
}

.item-content p {
  margin: 0 0 0.5rem 0;
}

.item-source {
  color: var(--text-secondary);
  margin-bottom: 0.5rem;
}

.item-source a {
  margin-left: 0.5rem;
  color: var(--primary-color);
  text-decoration: none;
}

.item-source a:hover {
  text-decoration: underline;
}

.item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
}

.tag {
  background-color: var(--bg-hover);
  color: var(--text-secondary);
  padding: 0.125rem 0.375rem;
  border-radius: 4px;
  font-size: 0.75rem;
}

.item-notes {
  font-size: 0.875rem;
  color: var(--text-secondary);
  border-top: 1px solid var(--border-color);
  padding-top: 0.5rem;
}

.add-research {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  padding: 1rem;
}

.add-research h4 {
  margin: 0 0 1rem 0;
  font-size: 1rem;
  font-weight: 500;
}
`;
