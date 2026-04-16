import { act, renderHook } from '@testing-library/react';
import { useForm } from '../useForm';

describe('useForm', () => {
  interface TestForm {
    email: string;
    password: string;
  }

  const initialValues: TestForm = {
    email: '',
    password: '',
  };

  it('should initialize with initial values', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        onSubmit: jest.fn(),
      })
    );

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
    expect(result.current.isSubmitting).toBe(false);
  });

  it('should handle input changes', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        onSubmit: jest.fn(),
      })
    );

    act(() => {
      result.current.handleChange({
        target: { name: 'email', value: 'test@example.com' },
      } as any);
    });

    expect(result.current.values.email).toBe('test@example.com');
  });

  it('should handle field blur', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        onSubmit: jest.fn(),
      })
    );

    act(() => {
      result.current.handleBlur({
        target: { name: 'email' },
      } as any);
    });

    expect(result.current.touched.email).toBe(true);
  });

  it('should validate form on submit', async () => {
    const validate = (values: TestForm) => {
      const errors: Record<string, string> = {};
      if (!values.email) {
        errors.email = 'Required';
      }
      return errors;
    };

    const onSubmit = jest.fn();

    const { result } = renderHook(() =>
      useForm({
        initialValues,
        validate,
        onSubmit,
      })
    );

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: jest.fn() } as any);
    });

    expect(result.current.errors.email).toBe('Required');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should call onSubmit when validation passes', async () => {
    const onSubmit = jest.fn();
    const validValues = {
      email: 'test@example.com',
      password: 'password123',
    };

    const { result } = renderHook(() =>
      useForm({
        initialValues: validValues,
        onSubmit,
      })
    );

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: jest.fn() } as any);
    });

    expect(onSubmit).toHaveBeenCalledWith(validValues);
  });

  it('should handle setFieldValue', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        onSubmit: jest.fn(),
      })
    );

    act(() => {
      result.current.setFieldValue('email', 'test@example.com');
    });

    expect(result.current.values.email).toBe('test@example.com');
  });

  it('should handle setFieldError', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        onSubmit: jest.fn(),
      })
    );

    act(() => {
      result.current.setFieldError('email', 'Invalid email');
    });

    expect(result.current.errors.email).toBe('Invalid email');
  });

  it('should reset form state', () => {
    const { result } = renderHook(() =>
      useForm({
        initialValues,
        onSubmit: jest.fn(),
      })
    );

    // Set some values and errors
    act(() => {
      result.current.setFieldValue('email', 'test@example.com');
      result.current.setFieldError('email', 'Invalid email');
      result.current.handleBlur({ target: { name: 'email' } } as any);
    });

    // Reset form
    act(() => {
      result.current.resetForm();
    });

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
    expect(result.current.isSubmitting).toBe(false);
  });
});
