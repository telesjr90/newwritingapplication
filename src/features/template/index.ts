export * from './components';
// Re-export commonly used components
export { default as TemplateComponent } from './components/TemplateComponent';
export { default as TemplateDetails } from './components/TemplateDetails';
export { default as TemplateList } from './components/TemplateList';
export * from './hooks';
// Re-export hooks
export { useTemplate } from './hooks/useTemplate';
export { useTemplateDetails } from './hooks/useTemplateDetails';
export { useTemplateList } from './hooks/useTemplateList';
export * from './services';
export * from './store';
// Re-export actions and selectors
export {
  templateActions,
  templateReducer,
  templateSelectors,
} from './store/templateSlice';
export * from './types';
