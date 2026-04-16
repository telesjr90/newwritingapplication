declare module 'dramatica' {
  // Import all types from the dramatica.ts file
  export * from './dramatica';

  // Add any additional type declarations specific to the module
  export interface DramaticaConfig {
    version: string;
    features: string[];
    options?: Record<string, any>;
  }
}
