/**
 * Atomic Design - Atoms
 *
 * Atoms are the basic building blocks of matter. Applied to web interfaces,
 * atoms are our HTML tags, such as a form label, an input, or a button.
 * They can also include more abstract elements like color palettes, fonts,
 * and animations.
 *
 * Characteristics of atoms:
 * - Single responsibility
 * - Highly reusable
 * - Independent of other components
 * - Stateless when possible
 * - Uses design tokens directly
 */

export * from './Badge';
export * from './Button';
export * from './Chip';
export * from '@/design-system/atoms/Skeleton/Skeleton';

// TODO: Add exports for future atomic components:
// export * from '@/design-system/atoms/Input/Input';
// export * from './Label';
// export * from './Icon';
// export * from './Text';
// export * from './Spinner';
// export * from './Avatar';
// export * from './Checkbox';
// export * from './Radio';
// export * from './Switch';
// export * from './Link';

