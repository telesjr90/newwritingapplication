import { BeliefNode, BeliefRelation } from '@/features/analysis/components/types/belief';

interface ControlConfig {
  enableDrag: boolean;
  enableSelection: boolean;
  enableHighlight: boolean;
  enableContextMenu: boolean;
  dragThreshold: number;
  selectionMode: 'single' | 'multiple';
}

interface ControlState {
  selectedNodes: Set<string>;
  hoveredNode: string | null;
  draggedNode: string | null;
  contextMenuNode: string | null;
  contextMenuPosition: { x: number; y: number } | null;
}

export class BeliefGraphControls {
  private config: ControlConfig;
  private state: ControlState;
  private eventListeners: Map<string, Set<(event: any) => void>>;

  constructor(config: Partial<ControlConfig> = {}) {
    this.config = {
      enableDrag: true,
      enableSelection: true,
      enableHighlight: true,
      enableContextMenu: true,
      dragThreshold: 5,
      selectionMode: 'single',
      ...config
    };

    this.state = {
      selectedNodes: new Set(),
      hoveredNode: null,
      draggedNode: null,
      contextMenuNode: null,
      contextMenuPosition: null
    };

    this.eventListeners = new Map();
  }

  // Event handling
  addEventListener(event: string, callback: (event: any) => void): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback);
  }

  removeEventListener(event: string, callback: (event: any) => void): void {
    this.eventListeners.get(event)?.delete(callback);
  }

  // Node selection
  selectNode(nodeId: string): void {
    if (!this.config.enableSelection) {return;}

    if (this.config.selectionMode === 'single') {
      this.state.selectedNodes.clear();
    }
    this.state.selectedNodes.add(nodeId);
    this.emitEvent('nodeSelected', { nodeId });
  }

  deselectNode(nodeId: string): void {
    if (this.state.selectedNodes.delete(nodeId)) {
      this.emitEvent('nodeDeselected', { nodeId });
    }
  }

  clearSelection(): void {
    this.state.selectedNodes.clear();
    this.emitEvent('selectionCleared', {});
  }

  // Node dragging
  startDrag(nodeId: string, position: { x: number; y: number }): void {
    if (!this.config.enableDrag) {return;}

    this.state.draggedNode = nodeId;
    this.emitEvent('dragStart', { nodeId, position });
  }

  updateDrag(position: { x: number; y: number }): void {
    if (!this.state.draggedNode) {return;}

    this.emitEvent('dragUpdate', {
      nodeId: this.state.draggedNode,
      position
    });
  }

  endDrag(): void {
    if (!this.state.draggedNode) {return;}

    const nodeId = this.state.draggedNode;
    this.state.draggedNode = null;
    this.emitEvent('dragEnd', { nodeId });
  }

  // Node highlighting
  setHoveredNode(nodeId: string | null): void {
    if (!this.config.enableHighlight) {return;}

    if (this.state.hoveredNode !== nodeId) {
      this.state.hoveredNode = nodeId;
      this.emitEvent('nodeHover', { nodeId });
    }
  }

  // Context menu
  showContextMenu(
    nodeId: string,
    position: { x: number; y: number }
  ): void {
    if (!this.config.enableContextMenu) {return;}

    this.state.contextMenuNode = nodeId;
    this.state.contextMenuPosition = position;
    this.emitEvent('contextMenu', { nodeId, position });
  }

  hideContextMenu(): void {
    if (this.state.contextMenuNode) {
      this.state.contextMenuNode = null;
      this.state.contextMenuPosition = null;
      this.emitEvent('contextMenuClosed', {});
    }
  }

  // State getters
  getSelectedNodes(): string[] {
    return Array.from(this.state.selectedNodes);
  }

  getHoveredNode(): string | null {
    return this.state.hoveredNode;
  }

  getDraggedNode(): string | null {
    return this.state.draggedNode;
  }

  getContextMenuInfo(): {
    nodeId: string | null;
    position: { x: number; y: number } | null;
  } {
    return {
      nodeId: this.state.contextMenuNode,
      position: this.state.contextMenuPosition
    };
  }

  private emitEvent(event: string, data: any): void {
    this.eventListeners.get(event)?.forEach(callback => callback(data));
  }
} 
