import { configureToMatchImageSnapshot } from 'jest-image-snapshot';
import { toMatchImageSnapshot } from 'jest-image-snapshot';
import '@testing-library/jest-dom';

expect.extend({ toMatchImageSnapshot });

const customConfig = {
  customDiffConfig: {
    threshold: 0.1,
  },
  failureThreshold: 0.02,
  failureThresholdType: 'percent',
};

beforeEach(() => {
  expect.extend({
    toMatchImageSnapshot: configureToMatchImageSnapshot(customConfig),
  });
});

// Percy configuration
if (process.env.PERCY_TOKEN) {
  const percy = require('@percy/script');
  global.percy = percy;
}

// Theme consistency helpers
export const themeVariants = ['light', 'dark', 'system'];
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

// Responsive testing helpers
export const viewports = Object.entries(breakpoints).map(([name, width]) => ({
  name,
  width,
  height: Math.round(width * 0.75),
})); 