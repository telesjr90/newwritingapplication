import { Action } from '@reduxjs/toolkit';
import { Character } from '@/store/redux/slices/characters/types';
import { PlotPoint } from '@/store/redux/slices/plot/types';
import { CharacterAction } from '@/store/redux/types';
import { AppMiddleware } from '@/store/redux/middleware/types';

export const charactersMiddleware: AppMiddleware =
  store => next => (action: Action) => {
    // Check if this is a character action
    if (!action.type?.startsWith('characters/')) {
      return next(action);
    }

    const characterAction = action as CharacterAction;

    // Log character actions
    console.log('Character action:', characterAction);

    // Handle character creation
    if (characterAction.type === 'characters/addCharacter') {
      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'success',
          message: 'Character added'
        }
      } as Action);
    }

    // Handle character updates
    if (characterAction.type === 'characters/updateCharacter') {
      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'success',
          message: 'Character updated'
        }
      } as Action);
    }

    // Handle character deletion
    if (characterAction.type === 'characters/deleteCharacter' && characterAction.payload?.id) {
      const state = store.getState();
      const { plotPoints } = state.plot;
      const characterId = characterAction.payload.id;

      // Check for plot point connections
      const connectedPlotPoints = plotPoints.filter((point: PlotPoint) =>
        point.characters?.includes(characterId)
      );

      if (connectedPlotPoints.length > 0) {
        store.dispatch({
          type: 'ui/showNotification',
          payload: {
            type: 'warning',
            message: 'Character removed from connected plot points'
          }
        } as Action);

        // Remove character from plot points
        connectedPlotPoints.forEach((point: PlotPoint) => {
          store.dispatch({
            type: 'plot/updatePlotPoint',
            payload: {
              id: point.id,
              characters: point.characters.filter((id: string) => id !== characterId)
            }
          } as Action);
        });
      }

      store.dispatch({
        type: 'ui/showNotification',
        payload: {
          type: 'success',
          message: 'Character deleted'
        }
      } as Action);
    }

    // Handle relationship updates
    if (characterAction.type === 'characters/updateRelationship' && characterAction.payload) {
      const state = store.getState();
      const { characters } = state.characters;
      const relationship = characterAction.payload;

      // Validate both characters exist
      const characterExists = (id: string) => characters.some((c: Character) => c.id === id);
      const bothCharactersExist = relationship.fromCharacterId && relationship.toCharacterId &&
                                 characterExists(relationship.fromCharacterId) &&
                                 characterExists(relationship.toCharacterId);

      if (!bothCharactersExist) {
        store.dispatch({
          type: 'ui/showNotification',
          payload: {
            type: 'error',
            message: 'One or both characters not found'
          }
        } as Action);
        return next(characterAction);
      }
    }

    return next(characterAction);
  };
