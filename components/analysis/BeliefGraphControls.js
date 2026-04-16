"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefGraphControls = void 0;
class BeliefGraphControls {
    constructor(config = {}) {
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
    addEventListener(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, new Set());
        }
        this.eventListeners.get(event).add(callback);
    }
    removeEventListener(event, callback) {
        this.eventListeners.get(event)?.delete(callback);
    }
    // Node selection
    selectNode(nodeId) {
        if (!this.config.enableSelection)
            return;
        if (this.config.selectionMode === 'single') {
            this.state.selectedNodes.clear();
        }
        this.state.selectedNodes.add(nodeId);
        this.emitEvent('nodeSelected', { nodeId });
    }
    deselectNode(nodeId) {
        if (this.state.selectedNodes.delete(nodeId)) {
            this.emitEvent('nodeDeselected', { nodeId });
        }
    }
    clearSelection() {
        this.state.selectedNodes.clear();
        this.emitEvent('selectionCleared', {});
    }
    // Node dragging
    startDrag(nodeId, position) {
        if (!this.config.enableDrag)
            return;
        this.state.draggedNode = nodeId;
        this.emitEvent('dragStart', { nodeId, position });
    }
    updateDrag(position) {
        if (!this.state.draggedNode)
            return;
        this.emitEvent('dragUpdate', {
            nodeId: this.state.draggedNode,
            position
        });
    }
    endDrag() {
        if (!this.state.draggedNode)
            return;
        const nodeId = this.state.draggedNode;
        this.state.draggedNode = null;
        this.emitEvent('dragEnd', { nodeId });
    }
    // Node highlighting
    setHoveredNode(nodeId) {
        if (!this.config.enableHighlight)
            return;
        if (this.state.hoveredNode !== nodeId) {
            this.state.hoveredNode = nodeId;
            this.emitEvent('nodeHover', { nodeId });
        }
    }
    // Context menu
    showContextMenu(nodeId, position) {
        if (!this.config.enableContextMenu)
            return;
        this.state.contextMenuNode = nodeId;
        this.state.contextMenuPosition = position;
        this.emitEvent('contextMenu', { nodeId, position });
    }
    hideContextMenu() {
        if (this.state.contextMenuNode) {
            this.state.contextMenuNode = null;
            this.state.contextMenuPosition = null;
            this.emitEvent('contextMenuClosed', {});
        }
    }
    // State getters
    getSelectedNodes() {
        return Array.from(this.state.selectedNodes);
    }
    getHoveredNode() {
        return this.state.hoveredNode;
    }
    getDraggedNode() {
        return this.state.draggedNode;
    }
    getContextMenuInfo() {
        return {
            nodeId: this.state.contextMenuNode,
            position: this.state.contextMenuPosition
        };
    }
    emitEvent(event, data) {
        this.eventListeners.get(event)?.forEach(callback => callback(data));
    }
}
exports.BeliefGraphControls = BeliefGraphControls;
