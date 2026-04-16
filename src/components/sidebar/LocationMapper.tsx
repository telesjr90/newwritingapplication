import React, { useCallback, useState } from 'react';

export interface Location {
  id: string;
  name: string;
  description: string;
  type: LocationType;
  appearances: string[];
  connectedLocations: string[];
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  tags: string[];
}

export enum LocationType {
  INDOOR = 'indoor',
  OUTDOOR = 'outdoor',
  FICTIONAL = 'fictional',
  HISTORICAL = 'historical',
  TRANSITIONAL = 'transitional',
}

interface LocationMapperProps {
  locations: Location[];
  onLocationClick?: (locationId: string) => void;
  onLocationAdd?: (location: Omit<Location, 'id'>) => void;
  onLocationUpdate?: (locationId: string, updates: Partial<Location>) => void;
}

export const LocationMapper: React.FC<LocationMapperProps> = ({
  locations,
  onLocationClick,
  onLocationAdd,
  onLocationUpdate,
}) => {
  const [filter, setFilter] = useState<string>('');
  const [selectedType, setSelectedType] = useState<LocationType | 'all'>('all');

  const filteredLocations = useCallback(() => {
    return locations.filter(location => {
      const matchesFilter =
        filter === '' ||
        location.name.toLowerCase().includes(filter.toLowerCase()) ||
        location.description.toLowerCase().includes(filter.toLowerCase()) ||
        location.tags.some(tag =>
          tag.toLowerCase().includes(filter.toLowerCase())
        );

      const matchesType =
        selectedType === 'all' || location.type === selectedType;

      return matchesFilter && matchesType;
    });
  }, [locations, filter, selectedType]);

  const getTypeIcon = useCallback((type: LocationType): string => {
    switch (type) {
      case LocationType.INDOOR:
        return '🏠';
      case LocationType.OUTDOOR:
        return '🌳';
      case LocationType.FICTIONAL:
        return '🌟';
      case LocationType.HISTORICAL:
        return '🏛️';
      case LocationType.TRANSITIONAL:
        return '🚶';
    }
  }, []);

  return (
    <div className="location-mapper">
      <div className="mapper-header">
        <h3>Locations</h3>
        <div className="filter-controls">
          <input
            type="text"
            placeholder="Search locations..."
            value={filter}
            onChange={e => setFilter(e.target.value)}
          />
          <select
            value={selectedType}
            onChange={e =>
              setSelectedType(e.target.value as LocationType | 'all')
            }
          >
            <option value="all">All Types</option>
            {Object.values(LocationType).map(type => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="locations-list">
        {filteredLocations().map(location => (
          <div
            key={location.id}
            className="location-item"
            onClick={() => onLocationClick?.(location.id)}
          >
            <div className="location-header">
              <div className="location-title">
                <span className="type-icon">{getTypeIcon(location.type)}</span>
                <span className="name">{location.name}</span>
              </div>
              <span className="appearance-count">
                {location.appearances.length} scenes
              </span>
            </div>

            <div className="location-description">{location.description}</div>

            {location.coordinates && (
              <div className="coordinates">
                {location.coordinates.latitude.toFixed(6)},{' '}
                {location.coordinates.longitude.toFixed(6)}
              </div>
            )}

            {location.tags.length > 0 && (
              <div className="tags">
                {location.tags.map((tag, index) => (
                  <span key={index} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {location.connectedLocations.length > 0 && (
              <div className="connected-locations">
                <span className="label">Connected to:</span>
                {location.connectedLocations.map(connectedId => {
                  const connectedLocation = locations.find(
                    l => l.id === connectedId
                  );
                  return (
                    connectedLocation && (
                      <span
                        key={connectedId}
                        className="connected-location"
                        onClick={e => {
                          e.stopPropagation();
                          onLocationClick?.(connectedId);
                        }}
                      >
                        {connectedLocation.name}
                      </span>
                    )
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <style jsx>{`
        .location-mapper {
          padding: 1rem;
        }

        .mapper-header {
          margin-bottom: 1.5rem;
        }

        .mapper-header h3 {
          margin: 0 0 1rem;
          color: #2c3e50;
          font-size: 1.1rem;
        }

        .filter-controls {
          display: flex;
          gap: 0.5rem;
        }

        .filter-controls input {
          flex: 1;
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 0.9rem;
        }

        .filter-controls select {
          padding: 0.5rem;
          border: 1px solid #ddd;
          border-radius: 4px;
          background: white;
          color: #2c3e50;
          font-size: 0.9rem;
        }

        .locations-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .location-item {
          background: white;
          border: 1px solid #eee;
          border-radius: 6px;
          padding: 0.75rem;
          cursor: pointer;
          transition: transform 0.2s ease;
        }

        .location-item:hover {
          transform: translateX(4px);
          border-color: #3498db;
        }

        .location-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .location-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .type-icon {
          font-size: 1.2rem;
        }

        .name {
          font-weight: 500;
          color: #2c3e50;
        }

        .appearance-count {
          font-size: 0.8rem;
          color: #7f8c8d;
        }

        .location-description {
          font-size: 0.9rem;
          color: #7f8c8d;
          margin-bottom: 0.5rem;
        }

        .coordinates {
          font-family: monospace;
          font-size: 0.8rem;
          color: #7f8c8d;
          margin-bottom: 0.5rem;
        }

        .tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.25rem;
          margin-bottom: 0.5rem;
        }

        .tag {
          background: #f8f9fa;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.8rem;
          color: #7f8c8d;
        }

        .connected-locations {
          font-size: 0.9rem;
          color: #7f8c8d;
        }

        .label {
          margin-right: 0.5rem;
        }

        .connected-location {
          color: #3498db;
          margin-right: 0.5rem;
          cursor: pointer;
        }

        .connected-location:hover {
          text-decoration: underline;
        }

        @media (max-width: 768px) {
          .filter-controls {
            flex-direction: column;
          }

          .location-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};
