import { Action } from '@reduxjs/toolkit';

// Action Types
export interface EditorAction extends Action {
  type: string;
  payload?: any;
}

export interface AnalysisAction extends Action {
  type: string;
  payload?: {
    content?: string;
    error?: string;
  };
}

export interface PlotAction extends Action {
  type: string;
  payload?: {
    id?: string;
    plotPoint?: any;
    arc?: any;
    type?: string;
    newOrder?: string[];
    characterId?: string;
    plotPointId?: string;
    arcId?: string;
  };
}

export interface CharacterAction extends Action {
  type: string;
  payload?: {
    id?: string;
    character?: any;
    characterId?: string;
    plotPointId?: string;
    arcId?: string;
    relationshipId?: string;
    fromCharacterId?: string;
    toCharacterId?: string;
  };
}

// Declare window augmentation for debounce timeouts
declare global {
  interface Window {
    analysisDebounceTimeout?: number;
    autosaveDebounceTimeout?: number;
  }
}
