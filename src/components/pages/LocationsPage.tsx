import { Location, LocationMapper, LocationType } from '@/components/sidebar/LocationMapper';
import * as React from 'react';
import styles from './LocationsPage.module.scss';

export const LocationsPage: React.FC = () => {
  const [locations, setLocations] = React.useState<Location[]>([
    {
      id: '1',
      name: 'Old City Police Station',
      type: LocationType.INDOOR,
      description:
        'A weathered brick building from the 1940s, serving as the main police headquarters.',
      appearances: ['Chapter 1: Initial Briefing', 'Chapter 3: Evidence Review'],
      connectedLocations: ['2'],
      tags: ['police', 'investigation', 'building'],
    },
    {
      id: '2',
      name: 'Riverside Park',
      type: LocationType.OUTDOOR,
      description:
        'A sprawling public park along the river, featuring walking trails and dense vegetation.',
      appearances: ['Chapter 1: Body Discovery', 'Chapter 4: Follow-up Investigation'],
      connectedLocations: ['1'],
      coordinates: {
        latitude: 47.6062,
        longitude: -122.3321,
      },
      tags: ['park', 'crime scene', 'nature'],
    },
  ]);

  const [selectedLocation, setSelectedLocation] = React.useState<Location | null>(null);

  const handleLocationClick = (locationId: string) => {
    const location = locations.find(loc => loc.id === locationId);
    setSelectedLocation(location || null);
  };

  const handleLocationAdd = (location: Omit<Location, 'id'>) => {
    const newLocation: Location = {
      ...location,
      id: Date.now().toString(),
    };
    setLocations(prev => [...prev, newLocation]);
  };

  const handleLocationUpdate = (locationId: string, updates: Partial<Location>) => {
    setLocations(prev =>
      prev.map(location => (location.id === locationId ? { ...location, ...updates } : location))
    );
    if (selectedLocation?.id === locationId) {
      setSelectedLocation(prev => (prev ? { ...prev, ...updates } : null));
    }
  };

  const handleLocationDelete = (locationId: string) => {
    setLocations(prev => prev.filter(location => location.id !== locationId));
    if (selectedLocation?.id === locationId) {
      setSelectedLocation(null);
    }
  };

  return (
    <div className={styles.locationsPage}>
      <div className={styles.editorToolbar}>
        <button
          className={styles.toolbarButton}
          onClick={() => {
            const newLocation: Omit<Location, 'id'> = {
              name: 'New Location',
              description: '',
              type: LocationType.INDOOR,
              appearances: [],
              connectedLocations: [],
              tags: [],
            };
            handleLocationAdd(newLocation);
          }}
        >
          Add Location
        </button>
        <button className={styles.toolbarButton}>Import</button>
        <button className={styles.toolbarButton}>Export</button>
        <button className={styles.toolbarButton}>Settings</button>
      </div>
      <div className={styles.locationsContent}>
        <div className={styles.locationsSidebar}>
          <LocationMapper
            locations={locations}
            onLocationClick={handleLocationClick}
            onLocationAdd={handleLocationAdd}
            onLocationUpdate={handleLocationUpdate}
          />
        </div>
        <div className={styles.locationMain}>
          {selectedLocation ? (
            <div className={styles.locationDetails}>
              <div className={styles.locationHeader}>
                <h2>{selectedLocation.name}</h2>
                <span className={styles.locationType}>{selectedLocation.type}</span>
              </div>
              <div className={styles.locationSection}>
                <h3>Description</h3>
                <p className={styles.locationDescription}>{selectedLocation.description}</p>
              </div>
              <div className={styles.locationSection}>
                <h3>Appearances</h3>
                <div className={styles.locationScenes}>
                  {selectedLocation.appearances.map((appearance, index) => (
                    <div key={index} className={styles.sceneItem}>
                      <span className={styles.sceneTitle}>{appearance}</span>
                    </div>
                  ))}
                </div>
              </div>
              {selectedLocation.coordinates && (
                <div className={styles.locationSection}>
                  <h3>Coordinates</h3>
                  <div className={styles.coordinates}>
                    {selectedLocation.coordinates.latitude.toFixed(6)},{' '}
                    {selectedLocation.coordinates.longitude.toFixed(6)}
                  </div>
                </div>
              )}
              <div className={styles.locationSection}>
                <h3>Tags</h3>
                <div className={styles.tags}>
                  {selectedLocation.tags.map((tag, index) => (
                    <span key={index} className={styles.tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className={styles.locationSection}>
                <h3>Connected Locations</h3>
                <div className={styles.connectedLocations}>
                  {selectedLocation.connectedLocations.map(connectedId => {
                    const connectedLocation = locations.find(l => l.id === connectedId);
                    return (
                      connectedLocation && (
                        <span
                          key={connectedId}
                          className={styles.connectedLocation}
                          onClick={() => handleLocationClick(connectedId)}
                        >
                          {connectedLocation.name}
                        </span>
                      )
                    );
                  })}
                </div>
              </div>
              <div className={styles.cardActions}>
                <button
                  className={styles.actionButton}
                  onClick={() => handleLocationDelete(selectedLocation.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.noSelection}>
              <h2>No Location Selected</h2>
              <p>Select a location from the list to view its details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
