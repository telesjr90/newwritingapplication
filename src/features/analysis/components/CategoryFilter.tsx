import React, { useCallback, useState } from 'react';

export interface Filter {
  id: string;
  name: string;
  value: string;
  type: 'text' | 'number' | 'boolean' | 'range';
}

export interface AnalysisCategory {
  id: string;
  name: string;
  description: string;
  filters: Filter[];
  active: boolean;
}

interface CategoryFilterProps {
  categories: AnalysisCategory[];
  onCategoryChange: (categories: string[]) => void;
  onFilterChange: (categoryId: string, filters: Record<string, any>) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  onCategoryChange,
  onFilterChange,
}) => {
  const [activeCategories, setActiveCategories] = useState<Set<string>>(
    new Set(categories.filter(c => c.active).map(c => c.id))
  );
  const [filterValues, setFilterValues] = useState<
    Record<string, Record<string, any>>
  >({});

  const handleCategoryToggle = useCallback(
    (categoryId: string) => {
      setActiveCategories(prev => {
        const next = new Set(prev);
        if (next.has(categoryId)) {
          next.delete(categoryId);
        } else {
          next.add(categoryId);
        }
        onCategoryChange(Array.from(next));
        return next;
      });
    },
    [onCategoryChange]
  );

  const handleFilterChange = useCallback(
    (categoryId: string, filterId: string, value: any) => {
      setFilterValues(prev => {
        const next = {
          ...prev,
          [categoryId]: {
            ...prev[categoryId],
            [filterId]: value,
          },
        };
        onFilterChange(categoryId, next[categoryId]);
        return next;
      });
    },
    [onFilterChange]
  );

  const renderFilter = useCallback(
    (category: AnalysisCategory, filter: Filter) => {
      const value = filterValues[category.id]?.[filter.id];

      switch (filter.type) {
        case 'text':
          return (
            <input
              type="text"
              value={value || ''}
              onChange={e =>
                handleFilterChange(category.id, filter.id, e.target.value)
              }
              placeholder={`Filter by ${filter.name.toLowerCase()}`}
              className="filter-input"
            />
          );
        case 'number':
          return (
            <input
              type="number"
              value={value || ''}
              onChange={e =>
                handleFilterChange(
                  category.id,
                  filter.id,
                  e.target.valueAsNumber
                )
              }
              placeholder={`Filter by ${filter.name.toLowerCase()}`}
              className="filter-input"
            />
          );
        case 'boolean':
          return (
            <label className="filter-checkbox">
              <input
                type="checkbox"
                checked={value || false}
                onChange={e =>
                  handleFilterChange(category.id, filter.id, e.target.checked)
                }
              />
              {filter.name}
            </label>
          );
        case 'range':
          return (
            <div className="filter-range">
              <input
                type="range"
                value={value || 0}
                onChange={e =>
                  handleFilterChange(
                    category.id,
                    filter.id,
                    e.target.valueAsNumber
                  )
                }
                min={0}
                max={100}
                step={1}
              />
              <span>{value || 0}%</span>
            </div>
          );
        default:
          return null;
      }
    },
    [filterValues, handleFilterChange]
  );

  return (
    <div className="category-filter">
      <div className="categories">
        <h3>Categories</h3>
        <div className="category-list">
          {categories.map(category => (
            <div
              key={category.id}
              className={`category-item ${
                activeCategories.has(category.id) ? 'active' : ''
              }`}
            >
              <label className="category-label">
                <input
                  type="checkbox"
                  checked={activeCategories.has(category.id)}
                  onChange={() => handleCategoryToggle(category.id)}
                />
                {category.name}
              </label>
              {activeCategories.has(category.id) &&
                category.filters.length > 0 && (
                  <div className="category-filters">
                    {category.filters.map(filter => (
                      <div key={filter.id} className="filter-item">
                        {renderFilter(category, filter)}
                      </div>
                    ))}
                  </div>
                )}
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .category-filter {
          background: #fff;
          border-radius: 8px;
          padding: 1rem;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .categories h3 {
          margin: 0 0 1rem;
          font-size: 1.1rem;
          color: #333;
        }

        .category-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .category-item {
          border: 1px solid #eee;
          border-radius: 4px;
          padding: 0.5rem;
        }

        .category-item.active {
          border-color: #3498db;
          background: #f8f9fa;
        }

        .category-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 500;
          cursor: pointer;
        }

        .category-filters {
          margin-top: 0.5rem;
          padding-top: 0.5rem;
          border-top: 1px solid #eee;
        }

        .filter-item {
          margin-top: 0.5rem;
        }

        .filter-input {
          width: 100%;
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 0.9rem;
        }

        .filter-checkbox {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
        }

        .filter-range {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .filter-range input {
          flex: 1;
        }

        .filter-range span {
          min-width: 3rem;
          text-align: right;
          color: #666;
        }
      `}</style>
    </div>
  );
};
