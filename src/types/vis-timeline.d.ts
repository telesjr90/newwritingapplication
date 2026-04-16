declare module 'vis-timeline' {
  import { DataSet } from 'vis-data';

  export interface TimelineItem {
    id: string | number;
    content: string;
    start: Date | number | string;
    end?: Date | number | string;
    type?: string;
    group?: string | number;
    className?: string;
    style?: string;
    subgroup?: string | number;
    title?: string;
    editable?: boolean;
  }

  export interface TimelineOptions {
    width?: string | number;
    height?: string | number;
    minHeight?: number;
    maxHeight?: number;
    autoResize?: boolean;
    start?: Date | number | string;
    end?: Date | number | string;
    min?: Date | number | string;
    max?: Date | number | string;
    zoomMin?: number;
    zoomMax?: number;
    moveable?: boolean;
    zoomable?: boolean;
    selectable?: boolean;
    editable?: boolean;
    stack?: boolean;
    stackSubgroups?: boolean;
    verticalScroll?: boolean;
    horizontalScroll?: boolean;
    zoomKey?: 'altKey' | 'ctrlKey' | 'metaKey';
    orientation?: 'top' | 'bottom';
    showCurrentTime?: boolean;
    showMajorLabels?: boolean;
    showMinorLabels?: boolean;
  }

  export class Timeline {
    constructor(
      container: HTMLElement,
      items: DataSet<TimelineItem> | TimelineItem[],
      groups: any,
      options?: TimelineOptions
    );

    on(event: string, callback: (params: any) => void): void;
    off(event: string, callback: (params: any) => void): void;
    destroy(): void;
    setItems(items: DataSet<TimelineItem> | TimelineItem[]): void;
    setGroups(groups: any): void;
    setOptions(options: TimelineOptions): void;
    setWindow(
      start: Date | number | string,
      end: Date | number | string,
      options?: any
    ): void;
    fit(options?: any): void;
    getWindow(): { start: Date; end: Date };
    moveTo(time: Date | number | string, options?: any): void;
    getSelectedItems(): Array<string | number>;
    setSelection(ids: Array<string | number>, options?: any): void;
  }
}
