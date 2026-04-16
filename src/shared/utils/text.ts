/**
 * Text utility functions for common string operations
 */

/**
 * Creates a consistent test ID for components
 */
export const createTestId = (...parts: string[]): string => parts.join('-');

/**
 * Formats text with proper capitalization
 */
export const capitalize = (text: string): string => {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

/**
 * Truncates text to a specified length with ellipsis
 */
export const truncate = (text: string, maxLength: number): string => {
  if (!text || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
};

/**
 * Removes special characters from text
 */
export const sanitizeText = (text: string): string => {
  return text.replace(/[^a-zA-Z0-9\s]/g, '');
};
