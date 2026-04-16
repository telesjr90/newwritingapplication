import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { PlotPoint } from '@/features/plot/types/plot.types';

interface PlotState {
  plotPoints: PlotPoint[];
  selectedPointId: string | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: PlotState = {
  plotPoints: [],
  selectedPointId: null,
  isLoading: false,
  error: null,
};

export const plotSlice = createSlice({
  name: 'plot',
  initialState,
  reducers: {
    setPlotPoints: (state, action: PayloadAction<PlotPoint[]>) => {
      state.plotPoints = action.payload;
    },
    addPlotPoint: (state, action: PayloadAction<PlotPoint>) => {
      state.plotPoints.push(action.payload);
    },
    updatePlotPoint: (state, action: PayloadAction<PlotPoint>) => {
      const index = state.plotPoints.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.plotPoints[index] = action.payload;
      }
    },
    deletePlotPoint: (state, action: PayloadAction<string>) => {
      state.plotPoints = state.plotPoints.filter(p => p.id !== action.payload);
    },
    setSelectedPoint: (state, action: PayloadAction<string | null>) => {
      state.selectedPointId = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    reorderPlotPoints: (state, action: PayloadAction<{ sourceIndex: number; destinationIndex: number }>) => {
      const { sourceIndex, destinationIndex } = action.payload;
      const [removed] = state.plotPoints.splice(sourceIndex, 1);
      state.plotPoints.splice(destinationIndex, 0, removed);
    },
  },
});

export const {
  setPlotPoints,
  addPlotPoint,
  updatePlotPoint,
  deletePlotPoint,
  setSelectedPoint,
  setLoading,
  setError,
  reorderPlotPoints,
} = plotSlice.actions;

export default plotSlice.reducer;
