import React from 'react';
import { DomainAnalysisToolbarProps, DomainType } from '../../types';
import styles from './styles.module.scss';

export const DomainAnalysisToolbar: React.FC<DomainAnalysisToolbarProps> = ({
  onTypeFilter,
  onMetricFilter,
  onSearch,
  onExport,
  selectedTypes,
  isLoading = false,
}) => {
  const handleTypeChange = (type: DomainType) => {
    const newTypes = selectedTypes.includes(type)
      ? selectedTypes.filter(t => t !== type)
      : [...selectedTypes, type];
    onTypeFilter(newTypes);
  };

  const handleMetricChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    const [metric, bound] = name.split('-');
    const numValue = parseFloat(value);

    if (!isNaN(numValue)) {
      onMetricFilter(metric, bound === 'min' ? numValue : 0, bound === 'max' ? numValue : 1);
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSearch(event.target.value);
  };

  return (
    <div className={styles.container}>
      <div className={styles.filters}>
        <div className={styles.typeFilters}>
          {Object.values(DomainType).map(type => (
            <label key={type} className={styles.typeFilter}>
              <input
                type="checkbox"
                checked={selectedTypes.includes(type)}
                onChange={() => handleTypeChange(type)}
                disabled={isLoading}
                className={styles.checkbox}
              />
              <span className={styles.label}>{type}</span>
            </label>
          ))}
        </div>

        <button
          onClick={onExport}
          disabled={isLoading}
          className={styles.exportButton}
          aria-label="Export analysis"
        >
          Export Analysis
        </button>
      </div>

      <div className={styles.controls}>
        <input
          type="text"
          placeholder="Search domains..."
          onChange={handleSearch}
          className={styles.searchInput}
          disabled={isLoading}
        />

        <div className={styles.metricFilters}>
          {['stability', 'complexity', 'coverage'].map(metric => (
            <div key={metric} className={styles.metricFilter}>
              <span className={styles.metricLabel}>{metric}</span>
              <div className={styles.metricInputs}>
                <input
                  type="number"
                  name={`${metric}-min`}
                  placeholder="Min"
                  min="0"
                  max="1"
                  step="0.1"
                  onChange={handleMetricChange}
                  className={styles.metricInput}
                  disabled={isLoading}
                />
                <input
                  type="number"
                  name={`${metric}-max`}
                  placeholder="Max"
                  min="0"
                  max="1"
                  step="0.1"
                  onChange={handleMetricChange}
                  className={styles.metricInput}
                  disabled={isLoading}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
