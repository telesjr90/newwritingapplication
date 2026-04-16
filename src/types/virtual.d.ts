declare module '@tanstack/react-virtual' {
  export interface VirtualItem {
    index: number;
    start: number;
    size: number;
    measureRef: (el: HTMLElement | null) => void;
  }

  export interface VirtualizerOptions {
    count: number;
    getScrollElement: () => HTMLElement | null;
    estimateSize: (index: number) => number;
    overscan?: number;
    scrollingDelay?: number;
    onChange?: (instance: VirtualizerInstance) => void;
  }

  export interface VirtualizerInstance {
    isScrolling: boolean;
    getVirtualItems: () => VirtualItem[];
    getTotalSize: () => number;
    measureElement: (el: HTMLElement | null) => void;
  }

  export function useVirtualizer(options: VirtualizerOptions): VirtualizerInstance;
} 