import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '@/store/selectors/store';
import { Step } from '@/store/selectors/types/navigation';

export const selectCurrentStepData = (state: RootState): Step | null => {
  const { currentStep, steps } = state.navigation;
  return currentStep ? steps[currentStep] : null;
};

const selectNavigationState = (state: RootState) => state.navigation;

export const selectNextSteps = createSelector(
  [selectNavigationState],
  ({ steps, currentStep, history }) => 
    Object.values(steps).filter(step => 
      !step.completed && 
      step.id !== currentStep &&
      !history.includes(step.id)
    )
);

export const selectProgressMetrics = createSelector(
  [selectNavigationState],
  ({ steps }) => {
    const stepsArray = Object.values(steps);
    const completedSteps = stepsArray.filter(step => step.completed).length;
    const totalSteps = stepsArray.length;
    
    const currentProgress = totalSteps === 0 ? 0 :
      (completedSteps / totalSteps) * 100;
    
    const estimatedTimeRemaining = stepsArray
      .filter(step => !step.completed)
      .reduce((total, step) => total + (step.estimatedTime || 0), 0);

    return {
      completedSteps,
      totalSteps,
      currentProgress,
      estimatedTimeRemaining,
    };
  }
); 
