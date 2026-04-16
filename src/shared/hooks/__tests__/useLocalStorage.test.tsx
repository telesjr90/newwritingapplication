import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from '../useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    window.localStorage.clear();
  });

  it('should return initial value when no value in localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));
    expect(result.current[0]).toBe('initial');
  });

  it('should return value from localStorage if it exists', () => {
    localStorage.setItem('test-key', JSON.stringify('stored value'));
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));
    expect(result.current[0]).toBe('stored value');
  });

  it('should update localStorage when value changes', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));

    act(() => {
      result.current[1]('new value');
    });

    expect(result.current[0]).toBe('new value');
    expect(JSON.parse(localStorage.getItem('test-key')!)).toBe('new value');
  });

  it('should handle complex objects', () => {
    const initialValue = { name: 'John', age: 30 };
    const { result } = renderHook(() =>
      useLocalStorage('test-key', initialValue)
    );

    const newValue = { name: 'Jane', age: 25 };
    act(() => {
      result.current[1](newValue);
    });

    expect(result.current[0]).toEqual(newValue);
    expect(JSON.parse(localStorage.getItem('test-key')!)).toEqual(newValue);
  });

  it('should handle function updates', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 0));

    act(() => {
      result.current[1](prev => prev + 1);
    });

    expect(result.current[0]).toBe(1);
    expect(JSON.parse(localStorage.getItem('test-key')!)).toBe(1);
  });

  it('should handle errors gracefully', () => {
    // Mock localStorage.getItem to throw error
    const mockConsoleWarn = jest.spyOn(console, 'warn').mockImplementation();
    const getItemSpy = jest.spyOn(Storage.prototype, 'getItem');
    getItemSpy.mockImplementationOnce(() => {
      throw new Error('Storage error');
    });

    const { result } = renderHook(() => useLocalStorage('test-key', 'initial'));
    expect(result.current[0]).toBe('initial');
    expect(mockConsoleWarn).toHaveBeenCalled();

    mockConsoleWarn.mockRestore();
    getItemSpy.mockRestore();
  });

  it('should sync values across hooks with same key', () => {
    // Create two hooks with same key
    const { result: result1 } = renderHook(() =>
      useLocalStorage('shared-key', 'initial')
    );
    const { result: result2 } = renderHook(() =>
      useLocalStorage('shared-key', 'initial')
    );

    // Update value in first hook
    act(() => {
      result1.current[1]('new value');
    });

    // Both hooks should have updated value
    expect(result1.current[0]).toBe('new value');
    expect(result2.current[0]).toBe('new value');
  });
});
