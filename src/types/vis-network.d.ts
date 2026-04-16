declare module 'vis-network/standalone' {
  export class Network {
    constructor(
      container: HTMLElement,
      data: { nodes: DataSet<Node>; edges: DataSet<Edge> },
      options?: Options
    );
    
    on(event: string, callback: (params: any) => void): void;
    off(event: string, callback: (params: any) => void): void;
    destroy(): void;
    getScale(): number;
    moveTo(options: { scale?: number; position?: { x: number; y: number } }): void;
    fit(options?: { animation?: { duration: number; easingFunction: string } }): void;
  }

  export class DataSet<T> {
    constructor(data?: T[]);
    add(data: T | T[]): void;
    update(data: T | T[]): void;
    remove(id: string | string[]): void;
    get(id: string): T;
    getIds(): string[];
    forEach(callback: (item: T) => void): void;
  }

  export interface Node {
    id: string;
    label?: string;
    title?: string;
    color?: {
      background?: string;
      border?: string;
      highlight?: {
        background?: string;
        border?: string;
      };
    };
    font?: {
      color?: string;
      size?: number;
    };
    size?: number;
    shape?: string;
    borderWidth?: number;
    shadow?: boolean;
  }

  export interface Edge {
    from: string;
    to: string;
    label?: string;
    title?: string;
    color?: string | { color: string; highlight: string };
    width?: number;
    arrows?: {
      to?: {
        enabled?: boolean;
        scaleFactor?: number;
      };
    };
    smooth?: boolean | {
      type: string;
    };
    shadow?: boolean;
  }

  export interface Options {
    nodes?: {
      shape?: string;
      size?: number;
      font?: {
        size?: number;
        color?: string;
      };
      borderWidth?: number;
      shadow?: boolean;
    };
    edges?: {
      width?: number;
      shadow?: boolean;
      smooth?: {
        type: string;
      };
      font?: {
        size?: number;
        align?: string;
      };
    };
    physics?: {
      enabled?: boolean;
      barnesHut?: {
        gravitationalConstant?: number;
        centralGravity?: number;
        springLength?: number;
        springConstant?: number;
        damping?: number;
      };
      stabilization?: {
        enabled?: boolean;
        iterations?: number;
        updateInterval?: number;
      };
    };
    interaction?: {
      hover?: boolean;
      tooltipDelay?: number;
      hideEdgesOnDrag?: boolean;
      hideEdgesOnZoom?: boolean;
      zoomView?: boolean;
      dragView?: boolean;
    };
  }
} 