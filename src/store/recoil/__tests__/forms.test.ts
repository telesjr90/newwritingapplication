import { snapshot_UNSTABLE } from 'recoil';
import {
    createFormState,
    FormCache,
    formCacheState,
    FormState,
    formSubmissionState,
    formValidationState,
} from '@/store/recoil/atoms/forms';

describe('Form State', () => {
  describe('Form State Creation', () => {
    it('should create a form state with default values', () => {
      const formId = 'testForm';
      const formState = createFormState(formId);
      const initialSnapshot = snapshot_UNSTABLE();

      expect(formState.key).toBe(`formState_${formId}`);

      const value = initialSnapshot.getLoadable(formState).getValue();
      expect(value).toEqual({
        fields: {},
        isSubmitting: false,
        submitCount: 0,
        hasErrors: false,
        error: null,
      });
    });

    it('should create unique form states for different forms', () => {
      const form1 = createFormState('form1');
      const form2 = createFormState('form2');

      expect(form1.key).not.toBe(form2.key);
    });
  });

  describe('Form Cache State', () => {
    it('should initialize with empty cache', () => {
      const initialSnapshot = snapshot_UNSTABLE();
      const cache = initialSnapshot.getLoadable(formCacheState).getValue();

      expect(cache).toEqual({});
    });

    it('should allow setting cache values', () => {
      const testCache: FormCache = {
        testForm: {
          data: { field1: 'value1' },
          timestamp: new Date().toISOString(),
        },
      };

      const modifiedSnapshot = snapshot_UNSTABLE(({ set }) => {
        set(formCacheState, testCache);
      });

      const cache = modifiedSnapshot.getLoadable(formCacheState).getValue();
      expect(cache).toEqual(testCache);
    });
  });

  describe('Form Validation State', () => {
    it('should initialize with empty validation state', () => {
      const initialSnapshot = snapshot_UNSTABLE();
      const validation = initialSnapshot.getLoadable(formValidationState).getValue();

      expect(validation).toEqual({});
    });

    it('should allow setting validation state', () => {
      const testValidation = {
        form1: true,
        form2: false,
      };

      const modifiedSnapshot = snapshot_UNSTABLE(({ set }) => {
        set(formValidationState, testValidation);
      });

      const validation = modifiedSnapshot.getLoadable(formValidationState).getValue();
      expect(validation).toEqual(testValidation);
    });
  });

  describe('Form Submission State', () => {
    it('should initialize with empty submission state', () => {
      const initialSnapshot = snapshot_UNSTABLE();
      const submission = initialSnapshot.getLoadable(formSubmissionState).getValue();

      expect(submission).toEqual({});
    });

    it('should allow setting submission state', () => {
      const testSubmission = {
        form1: {
          isSubmitting: true,
          lastSubmitted: new Date().toISOString(),
          error: null,
        },
      };

      const modifiedSnapshot = snapshot_UNSTABLE(({ set }) => {
        set(formSubmissionState, testSubmission);
      });

      const submission = modifiedSnapshot.getLoadable(formSubmissionState).getValue();
      expect(submission).toEqual(testSubmission);
    });
  });

  describe('Form State Integration', () => {
    it('should handle a complete form lifecycle', () => {
      const formId = 'testForm';
      const formState = createFormState(formId);

      // Initial state
      let snapshot = snapshot_UNSTABLE();
      let state = snapshot.getLoadable(formState).getValue();
      expect(state.isSubmitting).toBe(false);
      expect(state.submitCount).toBe(0);

      // Update form state
      const updatedState: FormState = {
        fields: {
          name: {
            value: 'Test',
            touched: true,
            error: null,
            isDirty: true,
          },
        },
        isSubmitting: true,
        submitCount: 1,
        hasErrors: false,
        error: null,
      };

      snapshot = snapshot_UNSTABLE(({ set }) => {
        set(formState, updatedState);
      });

      state = snapshot.getLoadable(formState).getValue();
      expect(state).toEqual(updatedState);
    });
  });
});
