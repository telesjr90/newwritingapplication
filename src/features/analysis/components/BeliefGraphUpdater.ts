import { BeliefNode, BeliefRelation } from '@/features/analysis/components/types/belief';
import { BeliefGraphRenderer } from '@/features/analysis/components/BeliefGraphRenderer';
import { BeliefGraphOptimizer } from '@/features/analysis/components/BeliefGraphOptimizer';

interface UpdateConfig {
  updateInterval: number;
  batchSize: number;
  throttleDelay: number;
  enableSmoothing: boolean;
}

export class BeliefGraphUpdater {
  private renderer: BeliefGraphRenderer;
  private optimizer: BeliefGraphOptimizer;
  private config: UpdateConfig;
  private updateQueue: Array<{
    type: 'add' | 'update' | 'remove';
    data: BeliefNode | BeliefRelation;
  }>;
  private isProcessing: boolean = false;
  private updateTimer: NodeJS.Timer | null = null;
  private lastUpdate: number = 0;

  constructor(
    renderer: BeliefGraphRenderer,
    optimizer: BeliefGraphOptimizer,
    config: Partial<UpdateConfig> = {}
  ) {
    this.renderer = renderer;
    this.optimizer = optimizer;
    this.config = {
      updateInterval: 16, // ~60fps
      batchSize: 10,
      throttleDelay: 100,
      enableSmoothing: true,
      ...config
    };
    this.updateQueue = [];
  }

  startUpdates(): void {
    if (this.updateTimer) {return;}

    this.updateTimer = setInterval(() => {
      this.processUpdateQueue();
    }, this.config.updateInterval);
  }

  stopUpdates(): void {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }
  }

  queueNodeUpdate(
    type: 'add' | 'update' | 'remove',
    node: BeliefNode
  ): void {
    this.updateQueue.push({ type, data: node });
    this.throttledUpdate();
  }

  queueRelationUpdate(
    type: 'add' | 'update' | 'remove',
    relation: BeliefRelation
  ): void {
    this.updateQueue.push({ type, data: relation });
    this.throttledUpdate();
  }

  private throttledUpdate = (): void => {
    const now = Date.now();
    if (now - this.lastUpdate >= this.config.throttleDelay) {
      this.processUpdateQueue();
      this.lastUpdate = now;
    }
  };

  private async processUpdateQueue(): Promise<void> {
    if (this.isProcessing || this.updateQueue.length === 0) {return;}

    this.isProcessing = true;
    const batch = this.updateQueue.splice(0, this.config.batchSize);

    try {
      // Group updates by type
      const updates = this.groupUpdates(batch);
      
      // Apply updates to the graph
      await this.applyUpdates(updates);

      // Optimize and re-render if needed
      if (batch.length > 0) {
        const viewport = this.getCurrentViewport();
        const optimized = this.optimizer.optimizeForViewport(
          updates.currentNodes,
          updates.currentRelations,
          viewport
        );

        this.renderer.render(
          optimized.beliefs,
          optimized.relations
        );
      }
    } catch (error) {
      console.error('Error processing updates:', error);
    } finally {
      this.isProcessing = false;
      
      // Process remaining updates if any
      if (this.updateQueue.length > 0) {
        this.throttledUpdate();
      }
    }
  }

  private groupUpdates(
    batch: Array<{
      type: 'add' | 'update' | 'remove';
      data: BeliefNode | BeliefRelation;
    }>
  ): {
    currentNodes: BeliefNode[];
    currentRelations: BeliefRelation[];
  } {
    const nodes = new Map<string, BeliefNode>();
    const relations = new Map<string, BeliefRelation>();

    batch.forEach(update => {
      if (this.isBeliefNode(update.data)) {
        if (update.type === 'remove') {
          nodes.delete(update.data.id);
        } else {
          nodes.set(update.data.id, update.data);
        }
      } else {
        if (update.type === 'remove') {
          relations.delete(update.data.id);
        } else {
          relations.set(update.data.id, update.data);
        }
      }
    });

    return {
      currentNodes: Array.from(nodes.values()),
      currentRelations: Array.from(relations.values())
    };
  }

  private async applyUpdates(
    updates: {
      currentNodes: BeliefNode[];
      currentRelations: BeliefRelation[];
    }
  ): Promise<void> {
    if (this.config.enableSmoothing) {
      await this.smoothTransition(updates);
    }
  }

  private async smoothTransition(
    updates: {
      currentNodes: BeliefNode[];
      currentRelations: BeliefRelation[];
    }
  ): Promise<void> {
    // Implement smooth transition animation
    // This would interpolate between current and new positions
  }

  private getCurrentViewport(): {
    width: number;
    height: number;
    scale: number;
    center: { x: number; y: number };
  } {
    // Get current viewport information from renderer
    return {
      width: 800,
      height: 600,
      scale: 1,
      center: { x: 400, y: 300 }
    };
  }

  private isBeliefNode(data: any): data is BeliefNode {
    return 'type' in data && 'context' in data;
  }

  dispose(): void {
    this.stopUpdates();
    this.updateQueue = [];
  }
} 
