declare module 'react' {
  export interface RefObject<T> {
    readonly current: T | null;
  }

  export function createRef<T>(): RefObject<T>;
  
  export interface ComponentClass<P = {}, S = {}> {
    new(props: P): Component<P, S>;
    displayName?: string;
  }

  export class Component<P = {}, S = {}> {
    constructor(props: P);
    readonly props: Readonly<P>;
    state: Readonly<S>;
    setState(state: S | ((prevState: S) => S)): void;
    forceUpdate(): void;
    render(): ReactElement | null;
  }

  export interface ReactElement<P = any> {
    type: string | ComponentClass<P>;
    props: P;
    key: string | null;
  }
} 