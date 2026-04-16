import { useState, useCallback } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';

interface FeedbackOptions {
  onSubmit?: (feedback: FeedbackData) => Promise<void>;
  onError?: (error: Error) => void;
  analyticsEnabled?: boolean;
  storageKey?: string;
  maxStoredFeedback?: number;
}

interface FeedbackData {
  type: 'bug' | 'feature' | 'improvement' | 'other';
  category?: string;
  title: string;
  description: string;
  rating?: number;
  metadata?: Record<string, any>;
  timestamp: number;
  userId?: string;
  sessionId?: string;
  environment?: {
    userAgent: string;
    screenSize: {
      width: number;
      height: number;
    };
    language: string;
    timezone: string;
  };
}

interface StoredFeedback extends FeedbackData {
  id: string;
  status: 'pending' | 'submitted' | 'failed';
  retryCount: number;
}

export function useFeedback({
  onSubmit,
  onError,
  analyticsEnabled = true,
  storageKey = 'user_feedback',
  maxStoredFeedback = 50,
}: FeedbackOptions = {}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { trackEvent } = useAnalytics({ enabled: analyticsEnabled });

  // Load stored feedback from localStorage
  const loadStoredFeedback = useCallback((): StoredFeedback[] => {
    try {
      const stored = localStorage.getItem(storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to load stored feedback:', error);
      return [];
    }
  }, [storageKey]);

  // Save feedback to localStorage
  const saveStoredFeedback = useCallback(
    (feedback: StoredFeedback[]) => {
      try {
        // Keep only the most recent feedback items up to maxStoredFeedback
        const trimmedFeedback = feedback.slice(-maxStoredFeedback);
        localStorage.setItem(storageKey, JSON.stringify(trimmedFeedback));
      } catch (error) {
        console.error('Failed to save feedback:', error);
      }
    },
    [storageKey, maxStoredFeedback]
  );

  // Generate environment data
  const getEnvironmentData = useCallback(() => {
    return {
      userAgent: navigator.userAgent,
      screenSize: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
  }, []);

  // Submit feedback
  const submitFeedback = useCallback(
    async (data: Omit<FeedbackData, 'timestamp' | 'environment'>) => {
      setIsSubmitting(true);
      setError(null);

      const fullFeedback: FeedbackData = {
        ...data,
        timestamp: Date.now(),
        environment: getEnvironmentData(),
      };

      try {
        if (onSubmit) {
          await onSubmit(fullFeedback);
        }

        if (analyticsEnabled) {
          trackEvent({
            type: 'feedback',
            category: 'user_feedback',
            action: 'submit',
            label: data.type,
            metadata: {
              feedbackType: data.type,
              category: data.category,
              rating: data.rating,
            },
          });
        }

        // Store the successful feedback
        const storedFeedback = loadStoredFeedback();
        const newStoredFeedback: StoredFeedback = {
          ...fullFeedback,
          id: generateFeedbackId(),
          status: 'submitted',
          retryCount: 0,
        };
        saveStoredFeedback([...storedFeedback, newStoredFeedback]);

        setIsSubmitting(false);
        return newStoredFeedback;
      } catch (error) {
        const errorObj = error instanceof Error ? error : new Error(String(error));
        setError(errorObj);
        onError?.(errorObj);

        // Store the failed feedback for retry
        const storedFeedback = loadStoredFeedback();
        const newStoredFeedback: StoredFeedback = {
          ...fullFeedback,
          id: generateFeedbackId(),
          status: 'failed',
          retryCount: 0,
        };
        saveStoredFeedback([...storedFeedback, newStoredFeedback]);

        setIsSubmitting(false);
        throw errorObj;
      }
    },
    [
      onSubmit,
      onError,
      analyticsEnabled,
      trackEvent,
      getEnvironmentData,
      loadStoredFeedback,
      saveStoredFeedback,
    ]
  );

  // Retry failed feedback submissions
  const retryFailedFeedback = useCallback(async () => {
    const storedFeedback = loadStoredFeedback();
    const failedFeedback = storedFeedback.filter(
      (feedback) => feedback.status === 'failed' && feedback.retryCount < 3
    );

    const results = await Promise.allSettled(
      failedFeedback.map(async (feedback) => {
        try {
          if (onSubmit) {
            await onSubmit(feedback);
          }
          return { ...feedback, status: 'submitted' as const };
        } catch (error) {
          return {
            ...feedback,
            status: 'failed' as const,
            retryCount: feedback.retryCount + 1,
          };
        }
      })
    );

    const updatedFeedback = storedFeedback.map((feedback) => {
      const result = results.find(
        (r) =>
          r.status === 'fulfilled' &&
          'id' in r.value &&
          r.value.id === feedback.id
      );
      return result && result.status === 'fulfilled'
        ? result.value
        : feedback;
    });

    saveStoredFeedback(updatedFeedback);
  }, [onSubmit, loadStoredFeedback, saveStoredFeedback]);

  // Clear stored feedback
  const clearStoredFeedback = useCallback(() => {
    localStorage.removeItem(storageKey);
  }, [storageKey]);

  return {
    submitFeedback,
    retryFailedFeedback,
    clearStoredFeedback,
    isSubmitting,
    error,
    loadStoredFeedback,
  };
}

// Helper function to generate a feedback ID
function generateFeedbackId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Helper HOC for components that need feedback functionality
export function withFeedback<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: FeedbackOptions = {}
) {
  return function WithFeedbackWrapper(props: P) {
    const feedback = useFeedback(options);
    return <WrappedComponent {...props} feedback={feedback} />;
  };
} 