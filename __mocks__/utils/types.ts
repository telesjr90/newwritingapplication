import type { HttpResponse } from 'msw'

export interface Character {
  id: string
  name: string
  type: 'PROTAGONIST' | 'ANTAGONIST' | 'SUPPORTING'
  traits: string[]
  relationships: string[]
  confidence: number
}

export interface Relationship {
  id: string
  source: string
  target: string
  type: 'ALLY' | 'ENEMY' | 'NEUTRAL'
  strength: number
  interactions: string[]
}

export interface Theme {
  id: string
  name: string
  description: string
  strength: number
}

export interface ThemeConnection {
  id: string
  source: string
  target: string
  type: string
  strength: number
}

export interface CharacterAnalysisRequest {
  text: string
  options?: {
    confidenceThreshold?: number
    maxCharacters?: number
  }
}

export interface RelationshipAnalysisRequest {
  characters: string[]
  options?: {
    strengthThreshold?: number
  }
}

export interface ThemeAnalysisRequest {
  text: string
  options?: {
    strengthThreshold?: number
    maxThemes?: number
  }
}

export interface AnalysisProgress {
  stage: string
  progress: number
  message: string
}

export type ApiResponse<T> = HttpResponse & {
  json(): Promise<T>
} 