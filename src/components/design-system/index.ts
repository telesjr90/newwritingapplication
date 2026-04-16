/**
 * Design System Architecture
 *
 * This design system follows atomic design principles to organize components
 * in a hierarchical structure from simple to complex.
 */

// Atoms: Basic building blocks (buttons, inputs, icons, etc.)
export * from './atoms';

// Molecules: Simple combinations of atoms (form fields, search bars, etc.)
// export * from './molecules';

// Organisms: Complex UI components (navigation bars, forms, etc.)
// export * from './organisms';

// Templates: Page-level layouts and structures
// export * from './templates';

// Theme: Design tokens and theme configuration
export { theme } from '../../styles/theme';
export type { Theme } from '../../styles/theme';

/**
 * Component Organization Guidelines
 *
 * 1. Atoms
 *    - Basic UI elements
 *    - Single responsibility
 *    - Highly reusable
 *    - Stateless when possible
 *    - Direct use of design tokens
 *
 * 2. Molecules
 *    - Combinations of atoms
 *    - Simple composite components
 *    - Limited business logic
 *    - Reusable across features
 *
 * 3. Organisms
 *    - Complex components
 *    - May contain business logic
 *    - Feature-specific functionality
 *    - Composed of molecules and atoms
 *
 * 4. Templates
 *    - Page layouts
 *    - Content structure
 *    - Placeholder components
 *    - Responsive behavior
 *
 * Guidelines:
 * - Each component should have its own directory
 * - Include README.md with documentation
 * - Export via index.ts files
 * - Use TypeScript for type safety
 * - Follow accessibility guidelines
 * - Include proper test coverage
 */

// Re-export common types
export type { ButtonProps } from './atoms/Button';
