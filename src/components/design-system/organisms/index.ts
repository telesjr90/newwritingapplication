/**
 * Atomic Design - Organisms
 *
 * Organisms are relatively complex UI components composed of groups of molecules
 * and/or atoms and/or other organisms. These organisms form distinct sections
 * of an interface.
 *
 * Characteristics of organisms:
 * - Complex components that form a relatively complete interface section
 * - Composed of molecules, atoms, and/or other organisms
 * - Can maintain complex state
 * - Often integrate with business logic and data
 * - May handle complex interactions and side effects
 */

export * from '@/design-system/organisms/Dialog/Dialog';
export * from './Drawer';
export * from './Menu';
export * from './Modal';

// TODO: Add exports for future organism components:
// export * from './Header';
// export * from './Footer';
// export * from './Sidebar';
// export * from './Navigation';

