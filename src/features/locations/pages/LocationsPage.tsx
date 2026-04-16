import { Location, LocationMapper, LocationType } from '@/components/sidebar/LocationMapper';
import { Card, CardContent, Grid, Typography } from '@mui/material';
import React from 'react';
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

  const handleLocationClick = (locationId: string): void => {
    const location = locations.find(loc => loc.id === locationId);
    setSelectedLocation(location || null);
  };

  const handleLocationAdd = (location: Omit<Location, 'id'>): void => {
    const newLocation: Location = {
      ...location,
      id: Date.now().toString(),
    };
    setLocations(prev => [...prev, newLocation]);
  };

  const handleLocationUpdate = (locationId: string, updates: Partial<Location>): void => {
    setLocations(prev =>
      prev.map(location => (location.id === locationId ? { ...location, ...updates } : location))
    );
    if (selectedLocation?.id === locationId) {
      setSelectedLocation(prev => (prev ? { ...prev, ...updates } : null));
    }
  };

  const handleLocationDelete = (locationId: string): void => {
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
            <Card className={styles.locationDetails}>
              <CardContent>
                <div className={styles.locationHeader}>
                  <Typography variant="h5" component="h2">
                    {selectedLocation.name}
                  </Typography>
                  <Typography variant="subtitle1" color="textSecondary">
                    {selectedLocation.type}
                  </Typography>
                </div>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Typography variant="h6">Description</Typography>
                    <Typography variant="body1" paragraph>
                      {selectedLocation.description}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="h6">Appearances</Typography>
                    <div className={styles.locationScenes}>
                      {selectedLocation.appearances.map((appearance, index) => (
                        <Typography key={index} variant="body2" className={styles.sceneItem}>
                          {appearance}
                        </Typography>
                      ))}
                    </div>
                  </Grid>
                  {selectedLocation.coordinates && (
                    <Grid item xs={12}>
                      <Typography variant="h6">Coordinates</Typography>
                      <Typography variant="body2" className={styles.coordinates}>
                        {selectedLocation.coordinates.latitude.toFixed(6)},{' '}
                        {selectedLocation.coordinates.longitude.toFixed(6)}
                      </Typography>
                    </Grid>
                  )}
                  <Grid item xs={12}>
                    <Typography variant="h6">Tags</Typography>
                    <div className={styles.tags}>
                      {selectedLocation.tags.map((tag, index) => (
                        <span key={index} className={styles.tag}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="h6">Connected Locations</Typography>
                    <div className={styles.connectedLocations}>
                      {selectedLocation.connectedLocations.map(connectedId => {
                        const connectedLocation = locations.find(l => l.id === connectedId);
                        return (
                          connectedLocation && (
                            <button
                              key={connectedId}
                              className={styles.connectedLocation}
                              onClick={() => handleLocationClick(connectedId)}
                            >
                              {connectedLocation.name}
                            </button>
                          )
                        );
                      })}
                    </div>
                  </Grid>
                  <Grid item xs={12}>
                    <button
                      className={styles.actionButton}
                      onClick={() => handleLocationDelete(selectedLocation.id)}
                    >
                      Delete
                    </button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ) : (
            <Card className={styles.noSelection}>
              <CardContent>
                <Typography variant="h5" component="h2">
                  No Location Selected
                </Typography>
                <Typography variant="body1">
                  Select a location from the list to view its details
                </Typography>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default LocationsPage;
