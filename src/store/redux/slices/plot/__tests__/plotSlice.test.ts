import { createTestStore } from '@/store/redux/__tests__/setup';
import {
    addArc,
    addPlotPoint,
    deleteArc,
    deletePlotPoint,
    PlotPoint,
    reorderStructure,
    setActiveArc,
    setActivePlotPoint,
    StoryArc,
    updateArc,
    updatePlotPoint,
} from '@/store/redux/slices/plot/plotSlice';

describe('Plot Slice', () => {
  const mockPlotPoint: PlotPoint = {
    id: 'plot1',
    title: 'Introduction',
    description: 'Opening scene',
    type: 'scene',
    position: 1,
    characters: ['char1'],
    arcs: ['arc1'],
    metadata: {
      created: '2024-01-01T00:00:00.000Z',
      lastModified: '2024-01-01T00:00:00.000Z',
      notes: 'Test notes',
    },
  };

  const mockArc: StoryArc = {
    id: 'arc1',
    name: 'Main Arc',
    description: 'Primary story arc',
    plotPoints: ['plot1'],
    characters: ['char1'],
    type: 'main',
    metadata: {
      created: '2024-01-01T00:00:00.000Z',
      lastModified: '2024-01-01T00:00:00.000Z',
      notes: 'Test notes',
    },
  };

  describe('Plot Points', () => {
    it('should add a plot point', () => {
      const store = createTestStore();
      store.dispatch(addPlotPoint(mockPlotPoint));

      const state = store.getState().plot;
      expect(state.plotPoints[mockPlotPoint.id]).toEqual(mockPlotPoint);
      expect(state.structure.scene).toContain(mockPlotPoint.id);
    });

    it('should update a plot point', () => {
      const store = createTestStore({
        plot: {
          plotPoints: { [mockPlotPoint.id]: mockPlotPoint },
          structure: { scene: [mockPlotPoint.id], chapter: [], act: [] },
        },
      });

      const update = {
        id: mockPlotPoint.id,
        title: 'Updated Title',
      };

      store.dispatch(updatePlotPoint(update));

      const state = store.getState().plot;
      expect(state.plotPoints[mockPlotPoint.id].title).toBe('Updated Title');
      expect(state.plotPoints[mockPlotPoint.id].description).toBe(mockPlotPoint.description);
    });

    it('should delete a plot point', () => {
      const store = createTestStore({
        plot: {
          plotPoints: { [mockPlotPoint.id]: mockPlotPoint },
          structure: { scene: [mockPlotPoint.id], chapter: [], act: [] },
        },
      });

      store.dispatch(deletePlotPoint(mockPlotPoint.id));

      const state = store.getState().plot;
      expect(state.plotPoints[mockPlotPoint.id]).toBeUndefined();
      expect(state.structure.scene).not.toContain(mockPlotPoint.id);
    });
  });

  describe('Story Arcs', () => {
    it('should add a story arc', () => {
      const store = createTestStore();
      store.dispatch(addArc(mockArc));

      const state = store.getState().plot;
      expect(state.arcs[mockArc.id]).toEqual(mockArc);
    });

    it('should update a story arc', () => {
      const store = createTestStore({
        plot: {
          arcs: { [mockArc.id]: mockArc },
        },
      });

      const update = {
        id: mockArc.id,
        name: 'Updated Arc',
      };

      store.dispatch(updateArc(update));

      const state = store.getState().plot;
      expect(state.arcs[mockArc.id].name).toBe('Updated Arc');
      expect(state.arcs[mockArc.id].description).toBe(mockArc.description);
    });

    it('should delete a story arc', () => {
      const store = createTestStore({
        plot: {
          arcs: { [mockArc.id]: mockArc },
        },
      });

      store.dispatch(deleteArc(mockArc.id));

      const state = store.getState().plot;
      expect(state.arcs[mockArc.id]).toBeUndefined();
    });
  });

  describe('Active States', () => {
    it('should set active plot point', () => {
      const store = createTestStore();
      store.dispatch(setActivePlotPoint(mockPlotPoint.id));

      const state = store.getState().plot;
      expect(state.activePlotPoint).toBe(mockPlotPoint.id);
    });

    it('should set active arc', () => {
      const store = createTestStore();
      store.dispatch(setActiveArc(mockArc.id));

      const state = store.getState().plot;
      expect(state.activeArc).toBe(mockArc.id);
    });
  });

  describe('Structure Management', () => {
    it('should reorder structure', () => {
      const store = createTestStore({
        plot: {
          structure: {
            scene: ['plot1', 'plot2', 'plot3'],
            chapter: [],
            act: [],
          },
        },
      });

      const newOrder = ['plot3', 'plot1', 'plot2'];
      store.dispatch(reorderStructure({ type: 'scene', newOrder }));

      const state = store.getState().plot;
      expect(state.structure.scene).toEqual(newOrder);
    });
  });
});
