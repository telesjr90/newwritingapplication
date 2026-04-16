import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface PlotPoint {
  id: string;
  title: string;
  description: string;
  type: 'scene' | 'chapter' | 'act' | 'subplot';
  position: number;
  characters: string[];
  arcs: string[];
  metadata: {
    created: string;
    lastModified: string;
    notes: string;
  };
}

export interface StoryArc {
  id: string;
  name: string;
  description: string;
  plotPoints: string[];
  characters: string[];
  type: 'main' | 'character' | 'subplot';
  metadata: {
    created: string;
    lastModified: string;
    notes: string;
  };
}

export interface PlotState {
  plotPoints: Record<string, PlotPoint>;
  arcs: Record<string, StoryArc>;
  activePlotPoint: string | null;
  activeArc: string | null;
  structure: {
    acts: string[];
    chapters: string[];
    scenes: string[];
  };
  error: string | null;
}

const initialState: PlotState = {
  plotPoints: {},
  arcs: {},
  activePlotPoint: null,
  activeArc: null,
  structure: {
    acts: [],
    chapters: [],
    scenes: [],
  },
  error: null,
};

export const plotSlice = createSlice({
  name: 'plot',
  initialState,
  reducers: {
    addPlotPoint: (state, action: PayloadAction<PlotPoint>) => {
      state.plotPoints[action.payload.id] = action.payload;
      const type = action.payload.type;
      if (type in state.structure) {
        state.structure[type as keyof typeof state.structure].push(action.payload.id);
      }
    },
    updatePlotPoint: (state, action: PayloadAction<Partial<PlotPoint> & { id: string }>) => {
      const { id, ...updates } = action.payload;
      if (state.plotPoints[id]) {
        state.plotPoints[id] = {
          ...state.plotPoints[id],
          ...updates,
          metadata: {
            ...state.plotPoints[id].metadata,
            lastModified: new Date().toISOString(),
          },
        };
      }
    },
    deletePlotPoint: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      const point = state.plotPoints[id];
      if (point) {
        // Remove from structure
        const type = point.type;
        if (type in state.structure) {
          state.structure[type as keyof typeof state.structure] =
            state.structure[type as keyof typeof state.structure].filter(pid => pid !== id);
        }
        // Remove from arcs
        Object.values(state.arcs).forEach(arc => {
          arc.plotPoints = arc.plotPoints.filter(pid => pid !== id);
        });
        delete state.plotPoints[id];
      }
      if (state.activePlotPoint === id) {
        state.activePlotPoint = null;
      }
    },
    addArc: (state, action: PayloadAction<StoryArc>) => {
      state.arcs[action.payload.id] = action.payload;
    },
    updateArc: (state, action: PayloadAction<Partial<StoryArc> & { id: string }>) => {
      const { id, ...updates } = action.payload;
      if (state.arcs[id]) {
        state.arcs[id] = {
          ...state.arcs[id],
          ...updates,
          metadata: {
            ...state.arcs[id].metadata,
            lastModified: new Date().toISOString(),
          },
        };
      }
    },
    deleteArc: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state.arcs[id];
      if (state.activeArc === id) {
        state.activeArc = null;
      }
    },
    setActivePlotPoint: (state, action: PayloadAction<string | null>) => {
      state.activePlotPoint = action.payload;
    },
    setActiveArc: (state, action: PayloadAction<string | null>) => {
      state.activeArc = action.payload;
    },
    reorderStructure: (state, action: PayloadAction<{
      type: keyof PlotState['structure'];
      newOrder: string[];
    }>) => {
      const { type, newOrder } = action.payload;
      state.structure[type] = newOrder;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  addPlotPoint,
  updatePlotPoint,
  deletePlotPoint,
  addArc,
  updateArc,
  deleteArc,
  setActivePlotPoint,
  setActiveArc,
  reorderStructure,
  setError,
} = plotSlice.actions;

export default plotSlice.reducer;
