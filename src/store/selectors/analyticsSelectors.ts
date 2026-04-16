import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '@/store/selectors/store';
import { UserInteraction, FeedbackData } from '@/store/selectors/types/navigation';

export const selectInteractions = (state: RootState) => state.analytics.interactions;
export const selectFeedback = (state: RootState) => state.analytics.feedback;
export const selectMetrics = (state: RootState) => state.analytics.metrics;

export const selectStepInteractions = createSelector(
  [selectInteractions, (state: RootState, stepId: string) => stepId],
  (interactions, stepId): UserInteraction[] => {
    return interactions.filter(interaction => interaction.stepId === stepId);
  }
);

export const selectStepFeedback = createSelector(
  [selectFeedback, (state: RootState, stepId: string) => stepId],
  (feedback, stepId): FeedbackData[] => {
    return feedback.filter(item => item.stepId === stepId);
  }
);

export const selectStepMetrics = createSelector(
  [selectStepInteractions, selectStepFeedback],
  (interactions, feedback) => {
    const totalDuration = interactions.reduce(
      (sum, interaction) => sum + (interaction.duration || 0),
      0
    );
    const averageDuration = interactions.length > 0 ? totalDuration / interactions.length : 0;
    
    const averageRating = feedback.length > 0
      ? feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.length
      : 0;

    return {
      interactionCount: interactions.length,
      averageDuration,
      feedbackCount: feedback.length,
      averageRating,
    };
  }
);

export const selectInteractionTrends = createSelector(
  [selectInteractions],
  (interactions): Record<string, number> => {
    return interactions.reduce((trends, interaction) => {
      const date = new Date(interaction.timestamp).toISOString().split('T')[0];
      trends[date] = (trends[date] || 0) + 1;
      return trends;
    }, {} as Record<string, number>);
  }
);

export const selectFeedbackCategories = createSelector(
  [selectFeedback],
  (feedback): Record<string, number> => {
    return feedback.reduce((categories, item) => {
      const category = item.category || 'general';
      categories[category] = (categories[category] || 0) + 1;
      return categories;
    }, {} as Record<string, number>);
  }
); 
