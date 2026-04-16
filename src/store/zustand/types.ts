import { StateCreator } from 'zustand';

// Generic store slice type
export type StoreSlice<T> = StateCreator<T>;

// Persistence configuration
export interface PersistOptions<T> {
  name: string;
  storage?: Storage;
  partialize?: (state: T) => Partial<T>;
  version?: number;
  migrate?: (persistedState: any, version: number) => T;
  merge?: (persistedState: any, currentState: T) => T;
}

// Store middleware type
export type Middleware<T> = (
  config: StateCreator<T>
) => StateCreator<T>;

// Store selector type
export type Selector<T, U> = (state: T) => U;

// Store action type
export type Action<T> = (state: T, ...args: any[]) => Partial<T> | void;

// Store subscription callback
export type Subscription<T> = (state: T, prevState: T) => void;

// Store API type
export interface StoreApi<T> {
  getState: () => T;
  setState: (partial: T | Partial<T> | ((state: T) => T | Partial<T>), replace?: boolean) => void;
  subscribe: (callback: Subscription<T>) => () => void;
  destroy: () => void;
}

// Store options type
export interface StoreOptions<T> {
  name?: string;
  persist?: boolean | PersistOptions<T>;
  middleware?: Middleware<T>[];
  devtools?: boolean;
}
