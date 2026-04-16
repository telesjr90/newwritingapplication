import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { NavigationState, Step, UserInteraction, FeedbackData } from '@/store/slices/types/navigation';

const initialState: NavigationState = {
  currentStep: null,
  steps: {},
  history: [],
  loading: false,
  error: null,
};

const navigationSlice = createSlice({
  name: 'navigation',
  initialState,
  reducers: {
    setCurrentStep: (state, action: PayloadAction<string>) => {
      state.history.push(action.payload);
      state.currentStep = action.payload;
    },
    addStep: (state, action: PayloadAction<Step>) => {
      state.steps[action.payload.id] = action.payload;
    },
    updateStepProgress: (state, action: PayloadAction<{ stepId: string; progress: number }>) => {
      if (state.steps[action.payload.stepId]) {
        state.steps[action.payload.stepId].progress = action.payload.progress;
      }
    },
    completeStep: (state, action: PayloadAction<string>) => {
      if (state.steps[action.payload]) {
        state.steps[action.payload].completed = true;
        state.steps[action.payload].progress = 100;
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    resetNavigation: (state) => {
      state.currentStep = null;
      state.history = [];
      state.error = null;
    },
  },
});

export const {
  setCurrentStep,
  addStep,
  updateStepProgress,
  completeStep,
  setLoading,
  setError,
  resetNavigation,
} = navigationSlice.actions;

export default navigationSlice.reducer; 
