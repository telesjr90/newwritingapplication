import * as React from 'react';

declare module 'react' {
  interface ErrorInfo {
    componentStack: string;
  }
}

export = React;
export as namespace React; 