import { BaseEntity } from './common';

/**
 * Model type definitions
 */

export interface User extends BaseEntity {
  email: string;
  name: string;
  avatar?: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  fontSize: number;
  notifications: boolean;
  language: string;
}

export interface Project extends BaseEntity {
  title: string;
  description: string;
  userId: string;
  status: 'draft' | 'published' | 'archived';
  tags: string[];
  collaborators: string[];
}

export interface Document extends BaseEntity {
  projectId: string;
  title: string;
  content: string;
  version: number;
  lastEditedBy: string;
  status: 'draft' | 'review' | 'final';
}

export interface Analysis extends BaseEntity {
  documentId: string;
  type: 'character' | 'plot' | 'theme' | 'style';
  results: AnalysisResults;
  status: 'pending' | 'processing' | 'completed' | 'error';
}

export interface AnalysisResults {
  summary: string;
  metrics: Record<string, number>;
  suggestions: string[];
  details: Record<string, any>;
}
