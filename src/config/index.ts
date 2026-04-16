/**
 * API configuration
 */
export const API_BASE_URL = process.env.NODE_ENV === 'test'
  ? 'http://test.local/api'
  : process.env.REACT_APP_API_URL || 'http://localhost:3001/api'

/**
 * Analysis configuration
 */
export const ANALYSIS_CONFIG = {
  defaultConfidenceThreshold: 0.7,
  defaultMaxCharacters: 10,
  defaultStrengthThreshold: 0.5
} 