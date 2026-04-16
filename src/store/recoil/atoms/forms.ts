import { atom } from 'recoil';

export interface FormField {
  value: string;
  touched: boolean;
  error: string | null;
  isDirty: boolean;
}

export interface FormState {
  fields: Record<string, FormField>;
  isSubmitting: boolean;
  submitCount: number;
  hasErrors: boolean;
  error: string | null;
}

export interface FormCache {
  [formId: string]: {
    data: Record<string, any>;
    timestamp: string;
  };
}

// Generic form state atom factory
export const createFormState = (formId: string) =>
  atom<FormState>({
    key: `formState_${formId}`,
    default: {
      fields: {},
      isSubmitting: false,
      submitCount: 0,
      hasErrors: false,
      error: null,
    },
  });

// Form cache for storing temporary form data
export const formCacheState = atom<FormCache>({
  key: 'formCacheState',
  default: {},
});

// Form validation state
export const formValidationState = atom<Record<string, boolean>>({
  key: 'formValidationState',
  default: {},
});

// Form submission state
export const formSubmissionState = atom<Record<string, {
  isSubmitting: boolean;
  lastSubmitted: string | null;
  error: string | null;
}>>({
  key: 'formSubmissionState',
  default: {},
});
