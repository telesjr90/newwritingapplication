import { ReactNode } from 'react';

/**
 * Template item interface
 */
export interface TemplateItem {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

/**
 * Template component props interface
 */
export interface TemplateProps {
  id: string;
  title: string;
  description?: string;
  onAction?: (id: string) => void;
  children?: ReactNode;
}

/**
 * Template state interface
 */
export interface TemplateState {
  items: TemplateItem[];
  selectedId: string | null;
  loading: boolean;
  error: Error | null;
}

/**
 * Template hook return interface
 */
export interface TemplateHookResult {
  data: TemplateItem | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Template service interface
 */
export interface TemplateService {
  getItem: (id: string) => Promise<TemplateItem>;
  getItems: () => Promise<TemplateItem[]>;
  createItem: (
    data: Omit<TemplateItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<TemplateItem>;
  updateItem: (
    id: string,
    data: Partial<TemplateItem>
  ) => Promise<TemplateItem>;
  deleteItem: (id: string) => Promise<void>;
}

/**
 * Template API response interfaces
 */
export interface TemplateResponse<T> {
  data: T;
  status: 'success' | 'error';
  message?: string;
}

export interface TemplateError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
