// Base breakpoint values in pixels
const values = {
  xs: 0,      // Mobile first, so starts at 0
  sm: 640,    // Small devices (phones, 640px and up)
  md: 768,    // Medium devices (tablets, 768px and up)
  lg: 1024,   // Large devices (laptops/desktops, 1024px and up)
  xl: 1280,   // Extra large devices (large desktops, 1280px and up)
  '2xl': 1536 // Extra extra large devices (larger desktops, 1536px and up)
} as const;

// Convert pixel values to em units for better accessibility
const pxToEm = (px: number) => `${px / 16}em`;

// Create up media queries (mobile first)
const up = {
  xs: `@media (min-width: ${pxToEm(values.xs)})`,
  sm: `@media (min-width: ${pxToEm(values.sm)})`,
  md: `@media (min-width: ${pxToEm(values.md)})`,
  lg: `@media (min-width: ${pxToEm(values.lg)})`,
  xl: `@media (min-width: ${pxToEm(values.xl)})`,
  '2xl': `@media (min-width: ${pxToEm(values['2xl'])})`
} as const;

// Create down media queries
const down = {
  xs: `@media (max-width: ${pxToEm(values.sm - 1)})`,
  sm: `@media (max-width: ${pxToEm(values.md - 1)})`,
  md: `@media (max-width: ${pxToEm(values.lg - 1)})`,
  lg: `@media (max-width: ${pxToEm(values.xl - 1)})`,
  xl: `@media (max-width: ${pxToEm(values['2xl'] - 1)})`,
  '2xl': `@media (max-width: ${pxToEm(values['2xl'])})`
} as const;

// Create between media queries
const between = {
  xs: {
    sm: `@media (min-width: ${pxToEm(values.xs)}) and (max-width: ${pxToEm(values.sm - 1)})`,
    md: `@media (min-width: ${pxToEm(values.xs)}) and (max-width: ${pxToEm(values.md - 1)})`,
    lg: `@media (min-width: ${pxToEm(values.xs)}) and (max-width: ${pxToEm(values.lg - 1)})`,
    xl: `@media (min-width: ${pxToEm(values.xs)}) and (max-width: ${pxToEm(values.xl - 1)})`,
    '2xl': `@media (min-width: ${pxToEm(values.xs)}) and (max-width: ${pxToEm(values['2xl'] - 1)})`
  },
  sm: {
    md: `@media (min-width: ${pxToEm(values.sm)}) and (max-width: ${pxToEm(values.md - 1)})`,
    lg: `@media (min-width: ${pxToEm(values.sm)}) and (max-width: ${pxToEm(values.lg - 1)})`,
    xl: `@media (min-width: ${pxToEm(values.sm)}) and (max-width: ${pxToEm(values.xl - 1)})`,
    '2xl': `@media (min-width: ${pxToEm(values.sm)}) and (max-width: ${pxToEm(values['2xl'] - 1)})`
  },
  md: {
    lg: `@media (min-width: ${pxToEm(values.md)}) and (max-width: ${pxToEm(values.lg - 1)})`,
    xl: `@media (min-width: ${pxToEm(values.md)}) and (max-width: ${pxToEm(values.xl - 1)})`,
    '2xl': `@media (min-width: ${pxToEm(values.md)}) and (max-width: ${pxToEm(values['2xl'] - 1)})`
  },
  lg: {
    xl: `@media (min-width: ${pxToEm(values.lg)}) and (max-width: ${pxToEm(values.xl - 1)})`,
    '2xl': `@media (min-width: ${pxToEm(values.lg)}) and (max-width: ${pxToEm(values['2xl'] - 1)})`
  },
  xl: {
    '2xl': `@media (min-width: ${pxToEm(values.xl)}) and (max-width: ${pxToEm(values['2xl'] - 1)})`
  }
} as const;

// Create only media queries
const only = {
  xs: between.xs.sm,
  sm: between.sm.md,
  md: between.md.lg,
  lg: between.lg.xl,
  xl: between.xl['2xl'],
  '2xl': `@media (min-width: ${pxToEm(values['2xl'])})`
} as const;

export const breakpoints = {
  values,
  up,
  down,
  between,
  only
} as const;

export type Breakpoints = typeof breakpoints;
export type BreakpointKey = keyof typeof values;

export const breakpoints = {
  // Core breakpoints
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',

  // Semantic breakpoints
  mobile: '320px',
  tablet: '768px',
  laptop: '1024px',
  desktop: '1280px',
  'wide-desktop': '1536px',

  // Feature-specific breakpoints
  'sidebar-collapse': '1024px',
  'navigation-collapse': '768px',
  'content-single-column': '640px',
  'content-readable': '65ch',

  // Component-specific breakpoints
  'form-stack': '480px',
  'card-stack': '640px',
  'grid-collapse': '768px',
  'table-scroll': '1024px',
} as const;

// Media query helpers
export const mediaQueries = {
  sm: `@media (min-width: ${breakpoints.sm})`,
  md: `@media (min-width: ${breakpoints.md})`,
  lg: `@media (min-width: ${breakpoints.lg})`,
  xl: `@media (min-width: ${breakpoints.xl})`,
  '2xl': `@media (min-width: ${breakpoints['2xl']})`,

  mobile: `@media (min-width: ${breakpoints.mobile})`,
  tablet: `@media (min-width: ${breakpoints.tablet})`,
  laptop: `@media (min-width: ${breakpoints.laptop})`,
  desktop: `@media (min-width: ${breakpoints.desktop})`,
  'wide-desktop': `@media (min-width: ${breakpoints['wide-desktop']})`,

  'sidebar-collapse': `@media (min-width: ${breakpoints['sidebar-collapse']})`,
  'navigation-collapse': `@media (min-width: ${breakpoints['navigation-collapse']})`,
  'content-single-column': `@media (min-width: ${breakpoints['content-single-column']})`,
  'content-readable': `@media (min-width: ${breakpoints['content-readable']})`,

  'form-stack': `@media (min-width: ${breakpoints['form-stack']})`,
  'card-stack': `@media (min-width: ${breakpoints['card-stack']})`,
  'grid-collapse': `@media (min-width: ${breakpoints['grid-collapse']})`,
  'table-scroll': `@media (min-width: ${breakpoints['table-scroll']})`,

  // Orientation
  portrait: '@media (orientation: portrait)',
  landscape: '@media (orientation: landscape)',

  // Preferences
  'prefers-dark': '@media (prefers-color-scheme: dark)',
  'prefers-light': '@media (prefers-color-scheme: light)',
  'prefers-reduced-motion': '@media (prefers-reduced-motion: reduce)',
  'high-contrast': '@media (prefers-contrast: high)',
} as const;

export type Breakpoints = typeof breakpoints;
export type MediaQueries = typeof mediaQueries;
