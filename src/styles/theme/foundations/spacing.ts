// Base spacing unit (1rem = 16px)
const baseUnit = 0.25; // 4px

export const spacing = {
  // Base spacing unit (4px)
  px: '1px',
  0: '0',
  0.5: '0.125rem',
  1: '0.25rem',
  1.5: '0.375rem',
  2: '0.5rem',
  2.5: '0.625rem',
  3: '0.75rem',
  3.5: '0.875rem',
  4: '1rem',
  5: '1.25rem',
  6: '1.5rem',
  7: '1.75rem',
  8: '2rem',
  9: '2.25rem',
  10: '2.5rem',
  11: '2.75rem',
  12: '3rem',
  14: '3.5rem',
  16: '4rem',
  20: '5rem',
  24: '6rem',
  28: '7rem',
  32: '8rem',
  36: '9rem',
  40: '10rem',
  44: '11rem',
  48: '12rem',
  52: '13rem',
  56: '14rem',
  60: '15rem',
  64: '16rem',
  72: '18rem',
  80: '20rem',
  96: '24rem',

  // Container widths
  container: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // Layout spacing
  layout: {
    gutter: 'var(--layout-gutter)',
    'gutter-sm': 'var(--layout-gutter-sm)',
    'gutter-lg': 'var(--layout-gutter-lg)',
    'content-width': 'var(--layout-content-width)',
    'sidebar-width': 'var(--layout-sidebar-width)',
    'header-height': 'var(--layout-header-height)',
    'footer-height': 'var(--layout-footer-height)',
  },

  // Component spacing
  component: {
    'spacing-xs': 'var(--component-spacing-xs)',
    'spacing-sm': 'var(--component-spacing-sm)',
    'spacing-md': 'var(--component-spacing-md)',
    'spacing-lg': 'var(--component-spacing-lg)',
    'spacing-xl': 'var(--component-spacing-xl)',
    'border-radius-sm': 'var(--component-border-radius-sm)',
    'border-radius-md': 'var(--component-border-radius-md)',
    'border-radius-lg': 'var(--component-border-radius-lg)',
    'border-width': 'var(--component-border-width)',
  },

  // Spacing scale
  scale: {
    xs: '0.5rem',    // 8px
    sm: '0.75rem',   // 12px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '2.5rem', // 40px
    '3xl': '3rem',   // 48px
    '4xl': '4rem'    // 64px
  },

  // Layout spacing
  layout: {
    page: '2rem',
    section: '4rem',
    component: '1.5rem'
  },

  // Component specific spacing
  components: {
    buttonPadding: '0.5rem 1rem',
    inputPadding: '0.5rem',
    cardPadding: '1.5rem',
    modalPadding: '2rem'
  },

  // Grid system
  grid: {
    gutter: '1rem',
    margin: '1rem'
  },

  // Semantic spacing for components
  component: {
    xs: `${baseUnit * 2}rem`,     // 8px
    sm: `${baseUnit * 3}rem`,     // 12px
    md: `${baseUnit * 4}rem`,     // 16px
    lg: `${baseUnit * 6}rem`,     // 24px
    xl: `${baseUnit * 8}rem`,     // 32px
    '2xl': `${baseUnit * 12}rem`, // 48px
    '3xl': `${baseUnit * 16}rem`, // 64px
  },

  // Layout spacing
  layout: {
    page: {
      x: `${baseUnit * 16}rem`, // 64px horizontal padding
      y: `${baseUnit * 12}rem`, // 48px vertical padding
    },
    section: {
      x: `${baseUnit * 8}rem`, // 32px horizontal padding
      y: `${baseUnit * 12}rem`, // 48px vertical padding
    },
    card: {
      x: `${baseUnit * 6}rem`, // 24px horizontal padding
      y: `${baseUnit * 6}rem`, // 24px vertical padding
    },
  },

  // Gaps for grid and flex layouts
  gap: {
    xs: `${baseUnit * 2}rem`,     // 8px
    sm: `${baseUnit * 3}rem`,     // 12px
    md: `${baseUnit * 4}rem`,     // 16px
    lg: `${baseUnit * 6}rem`,     // 24px
    xl: `${baseUnit * 8}rem`,     // 32px
    '2xl': `${baseUnit * 12}rem`, // 48px
  },

  // Insets for positioning
  inset: {
    0: '0',
    xs: `${baseUnit * 2}rem`,     // 8px
    sm: `${baseUnit * 3}rem`,     // 12px
    md: `${baseUnit * 4}rem`,     // 16px
    lg: `${baseUnit * 6}rem`,     // 24px
    xl: `${baseUnit * 8}rem`,     // 32px
    '2xl': `${baseUnit * 12}rem`, // 48px
  },

  // Border radius
  borderRadius: {
    none: '0',
    sm: '0.125rem',    // 2px
    md: '0.25rem',     // 4px
    lg: '0.5rem',      // 8px
    xl: '0.75rem',     // 12px
    '2xl': '1rem',     // 16px
    '3xl': '1.5rem',   // 24px
    full: '9999px',
  }
} as const;

export type Spacing = typeof spacing;
