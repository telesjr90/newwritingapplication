declare module '@testing-library/react' {
  import { ReactElement } from 'react';

  export interface RenderOptions {
    container?: HTMLElement;
    baseElement?: HTMLElement;
    hydrate?: boolean;
    wrapper?: React.ComponentType<{children: ReactElement}>;
  }

  export interface RenderResult {
    container: HTMLElement;
    baseElement: HTMLElement;
    debug: (baseElement?: HTMLElement | DocumentFragment) => void;
    rerender: (ui: ReactElement) => void;
    unmount: () => void;
    asFragment: () => DocumentFragment;
    findByTestId: (id: string) => Promise<HTMLElement>;
    findByText: (text: string | RegExp) => Promise<HTMLElement>;
    // Add other necessary methods
  }

  export function render(
    ui: ReactElement,
    options?: RenderOptions
  ): RenderResult;

  export const screen: {
    getByText: (text: string | RegExp) => HTMLElement;
    getByTestId: (id: string) => HTMLElement;
    findByText: (text: string | RegExp) => Promise<HTMLElement>;
    findByTestId: (id: string) => Promise<HTMLElement>;
    // Add other necessary methods
  };

  export const fireEvent: {
    click: (element: HTMLElement) => boolean;
    change: (element: HTMLElement, options: { target: { value: string } }) => boolean;
    // Add other necessary events
  };
} 