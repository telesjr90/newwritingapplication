import { useState, useEffect, useCallback, useRef } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useProgress } from '@/hooks/useProgress';

interface NavigationOptions {
  steps: NavigationStep[];
  initialStep?: number;
  onStepChange?: (step: NavigationStep) => void;
  onComplete?: () => void;
  analyticsEnabled?: boolean;
  validateStep?: (step: NavigationStep) => Promise<boolean> | boolean;
  persistProgress?: boolean;
  storageKey?: string;
}

interface NavigationStep {
  id: number;
  title: string;
  description?: string;
  path: string;
  isOptional?: boolean;
  requiredSteps?: number[];
  validationRules?: ValidationRule[];
  metadata?: Record<string, any>;
}

interface ValidationRule {
  id: string;
  validate: () => Promise<boolean> | boolean;
  errorMessage: string;
}

interface NavigationState {
  currentStep: number;
  completedSteps: number[];
  history: number[];
  validationErrors: Record<number, string[]>;
}

export function useNavigation({
  steps,
  initialStep = 0,
  onStepChange,
  onComplete,
  analyticsEnabled = true,
  validateStep,
  persistProgress = true,
  storageKey = 'navigation_state',
}: NavigationOptions) {
  const [state, setState] = useState<NavigationState>(() => {
    if (persistProgress) {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        return JSON.parse(stored);
      }
    }
    return {
      currentStep: initialStep,
      completedSteps: [],
      history: [initialStep],
      validationErrors: {},
    };
  });

  const { trackEvent } = useAnalytics({ enabled: analyticsEnabled });
  const { updateProgress } = useProgress();
  const isNavigatingRef = useRef(false);

  // Save state to storage
  const saveState = useCallback(
    (newState: NavigationState) => {
      if (persistProgress) {
        localStorage.setItem(storageKey, JSON.stringify(newState));
      }
    },
    [persistProgress, storageKey]
  );

  // Get current step data
  const getCurrentStep = useCallback(() => {
    return steps.find((step) => step.id === state.currentStep);
  }, [steps, state.currentStep]);

  // Check if a step is available
  const isStepAvailable = useCallback(
    (stepId: number) => {
      const step = steps.find((s) => s.id === stepId);
      if (!step) {return false;}

      // Check if required steps are completed
      if (step.requiredSteps?.length) {
        return step.requiredSteps.every((requiredStep) =>
          state.completedSteps.includes(requiredStep)
        );
      }

      return true;
    },
    [steps, state.completedSteps]
  );

  // Validate current step
  const validateCurrentStep = useCallback(async () => {
    const currentStep = getCurrentStep();
    if (!currentStep) {return false;}

    try {
      // Clear previous validation errors
      setState((prev) => ({
        ...prev,
        validationErrors: {
          ...prev.validationErrors,
          [currentStep.id]: [],
        },
      }));

      // Run custom step validation
      if (validateStep) {
        const isValid = await validateStep(currentStep);
        if (!isValid) {return false;}
      }

      // Run validation rules
      if (currentStep.validationRules?.length) {
        const errors: string[] = [];
        
        for (const rule of currentStep.validationRules) {
          const isValid = await rule.validate();
          if (!isValid) {
            errors.push(rule.errorMessage);
          }
        }

        if (errors.length > 0) {
          setState((prev) => ({
            ...prev,
            validationErrors: {
              ...prev.validationErrors,
              [currentStep.id]: errors,
            },
          }));
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error('Step validation failed:', error);
      return false;
    }
  }, [getCurrentStep, validateStep]);

  // Navigate to a specific step
  const navigateToStep = useCallback(
    async (stepId: number) => {
      if (isNavigatingRef.current) {return;}
      isNavigatingRef.current = true;

      try {
        const targetStep = steps.find((step) => step.id === stepId);
        if (!targetStep) {
          throw new Error(`Step ${stepId} not found`);
        }

        // Check if step is available
        if (!isStepAvailable(stepId)) {
          throw new Error(`Step ${stepId} is not available`);
        }

        // Validate current step before navigation
        const isValid = await validateCurrentStep();
        if (!isValid) {
          throw new Error('Current step validation failed');
        }

        const newState = {
          ...state,
          currentStep: stepId,
          history: [...state.history, stepId],
        };

        setState(newState);
        saveState(newState);
        onStepChange?.(targetStep);

        if (analyticsEnabled) {
          trackEvent({
            type: 'navigation',
            category: 'step_navigation',
            action: 'navigate',
            label: targetStep.title,
            metadata: {
              fromStep: state.currentStep,
              toStep: stepId,
              ...targetStep.metadata,
            },
          });
        }

        // Update progress
        updateProgress({
          step: stepId,
          completed: true,
          timestamp: Date.now(),
          metadata: targetStep.metadata,
        });
      } catch (error) {
        console.error('Navigation failed:', error);
        throw error;
      } finally {
        isNavigatingRef.current = false;
      }
    },
    [
      steps,
      state,
      isStepAvailable,
      validateCurrentStep,
      saveState,
      onStepChange,
      analyticsEnabled,
      trackEvent,
      updateProgress,
    ]
  );

  // Navigate to next step
  const nextStep = useCallback(async () => {
    const currentIndex = steps.findIndex((step) => step.id === state.currentStep);
    if (currentIndex === steps.length - 1) {
      onComplete?.();
      return;
    }

    const nextAvailableStep = steps
      .slice(currentIndex + 1)
      .find((step) => isStepAvailable(step.id));

    if (nextAvailableStep) {
      await navigateToStep(nextAvailableStep.id);
    }
  }, [steps, state.currentStep, isStepAvailable, navigateToStep, onComplete]);

  // Navigate to previous step
  const previousStep = useCallback(() => {
    const previousStepId = state.history[state.history.length - 2];
    if (previousStepId !== undefined) {
      const newState = {
        ...state,
        currentStep: previousStepId,
        history: state.history.slice(0, -1),
      };
      setState(newState);
      saveState(newState);

      const previousStep = steps.find((step) => step.id === previousStepId);
      if (previousStep) {
        onStepChange?.(previousStep);

        if (analyticsEnabled) {
          trackEvent({
            type: 'navigation',
            category: 'step_navigation',
            action: 'back',
            label: previousStep.title,
            metadata: {
              fromStep: state.currentStep,
              toStep: previousStepId,
              ...previousStep.metadata,
            },
          });
        }
      }
    }
  }, [
    state,
    steps,
    saveState,
    onStepChange,
    analyticsEnabled,
    trackEvent,
  ]);

  // Reset navigation
  const reset = useCallback(() => {
    const newState = {
      currentStep: initialStep,
      completedSteps: [],
      history: [initialStep],
      validationErrors: {},
    };
    setState(newState);
    saveState(newState);

    if (analyticsEnabled) {
      trackEvent({
        type: 'navigation',
        category: 'step_navigation',
        action: 'reset',
      });
    }
  }, [initialStep, saveState, analyticsEnabled, trackEvent]);

  // Load initial state
  useEffect(() => {
    const currentStep = getCurrentStep();
    if (currentStep) {
      onStepChange?.(currentStep);
    }
  }, []);

  return {
    currentStep: getCurrentStep(),
    steps,
    completedSteps: state.completedSteps,
    history: state.history,
    validationErrors: state.validationErrors,
    isStepAvailable,
    navigateToStep,
    nextStep,
    previousStep,
    reset,
    validateCurrentStep,
  };
}

// Helper HOC for components that need navigation
export function withNavigation<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: NavigationOptions
) {
  return function WithNavigationWrapper(props: P) {
    const navigation = useNavigation(options);
    return <WrappedComponent {...props} navigation={navigation} />;
  };
} 