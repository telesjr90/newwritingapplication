import { devLogger } from '@/services/api/utils/devLogger';
import { PerformanceMonitor } from '@/services/api/utils/performanceMonitor';

interface LoadBalancerConfig {
  strategy: 'round-robin' | 'least-connections' | 'weighted';
  healthCheckInterval: number;
  failureThreshold: number;
}

interface Node {
  id: string;
  url: string;
  weight: number;
  activeConnections: number;
  healthy: boolean;
  lastResponseTime: number;
  consecutiveFailures: number;
  totalRequests: number;
  successfulRequests: number;
  lastHealthCheck: number;
}

interface NodeMetrics {
  responseTime: number;
  success: boolean;
}

export class LoadBalancer {
  private config: LoadBalancerConfig;
  private nodes: Map<string, Node>;
  private currentNodeIndex: number;
  private healthCheckInterval: NodeJS.Timeout;

  constructor(config: LoadBalancerConfig) {
    this.config = config;
    this.nodes = new Map();
    this.currentNodeIndex = 0;
    this.startHealthChecks();
  }

  public addNode(id: string, url: string, weight: number = 1): void {
    const node: Node = {
      id,
      url,
      weight,
      activeConnections: 0,
      healthy: true,
      lastResponseTime: 0,
      consecutiveFailures: 0,
      totalRequests: 0,
      successfulRequests: 0,
      lastHealthCheck: Date.now(),
    };

    this.nodes.set(id, node);
    this.performHealthCheck(node);

    devLogger.info('Node added to load balancer', { id, url, weight });
  }

  public removeNode(id: string): void {
    this.nodes.delete(id);
    devLogger.info('Node removed from load balancer', { id });
  }

  public getNextNode(): Node | undefined {
    const healthyNodes = Array.from(this.nodes.values()).filter(node => node.healthy);
    if (healthyNodes.length === 0) {
      return undefined;
    }

    let selectedNode: Node;
    switch (this.config.strategy) {
      case 'round-robin':
        selectedNode = this.getRoundRobinNode(healthyNodes);
        break;
      case 'least-connections':
        selectedNode = this.getLeastConnectionsNode(healthyNodes);
        break;
      case 'weighted':
        selectedNode = this.getWeightedNode(healthyNodes);
        break;
      default:
        selectedNode = healthyNodes[0];
    }

    if (selectedNode) {
      selectedNode.activeConnections++;
      selectedNode.totalRequests++;
      this.recordNodeMetrics(selectedNode);
    }

    return selectedNode;
  }

  private getRoundRobinNode(nodes: Node[]): Node {
    this.currentNodeIndex = (this.currentNodeIndex + 1) % nodes.length;
    return nodes[this.currentNodeIndex];
  }

  private getLeastConnectionsNode(nodes: Node[]): Node {
    return nodes.reduce((min, node) => 
      node.activeConnections < min.activeConnections ? node : min
    );
  }

  private getWeightedNode(nodes: Node[]): Node {
    const totalWeight = nodes.reduce((sum, node) => sum + node.weight, 0);
    let random = Math.random() * totalWeight;
    
    for (const node of nodes) {
      random -= node.weight;
      if (random <= 0) {
        return node;
      }
    }

    return nodes[nodes.length - 1];
  }

  private startHealthChecks(): void {
    this.healthCheckInterval = setInterval(() => {
      this.performHealthChecks();
    }, this.config.healthCheckInterval);
  }

  private async performHealthChecks(): Promise<void> {
    const checkPromises = Array.from(this.nodes.values()).map(node => 
      this.performHealthCheck(node)
    );

    try {
      await Promise.all(checkPromises);
      this.recordHealthMetrics();
    } catch (error) {
      devLogger.error('Health check failed', { error });
    }
  }

  private async performHealthCheck(node: Node): Promise<void> {
    const startTime = Date.now();
    
    try {
      // Implement health check logic
      // This could be a ping, HTTP request, or custom health check
      await this.checkNodeHealth(node);
      
      // Update node status
      node.healthy = true;
      node.consecutiveFailures = 0;
      node.lastResponseTime = Date.now() - startTime;
      node.lastHealthCheck = Date.now();

      PerformanceMonitor.recordMetric(`node_${node.id}_health_check_success`, 1);
    } catch (error) {
      node.consecutiveFailures++;
      if (node.consecutiveFailures >= this.config.failureThreshold) {
        node.healthy = false;
      }

      PerformanceMonitor.recordMetric(`node_${node.id}_health_check_failure`, 1);
      devLogger.warn('Node health check failed', {
        nodeId: node.id,
        consecutiveFailures: node.consecutiveFailures,
        error,
      });
    }
  }

  private async checkNodeHealth(node: Node): Promise<void> {
    // Implement actual health check logic
    // This would typically make a request to the node's health endpoint
  }

  public updateNodeMetrics(nodeId: string, metrics: NodeMetrics): void {
    const node = this.nodes.get(nodeId);
    if (!node) {
      return;
    }

    node.lastResponseTime = metrics.responseTime;
    node.activeConnections = Math.max(0, node.activeConnections - 1);
    if (metrics.success) {
      node.successfulRequests++;
    }

    this.recordNodeMetrics(node);
  }

  private recordNodeMetrics(node: Node): void {
    PerformanceMonitor.recordMetric(`node_${node.id}_active_connections`, node.activeConnections);
    PerformanceMonitor.recordMetric(`node_${node.id}_response_time`, node.lastResponseTime);
    PerformanceMonitor.recordMetric(`node_${node.id}_success_rate`, 
      node.successfulRequests / node.totalRequests
    );
  }

  private recordHealthMetrics(): void {
    const healthyNodeCount = Array.from(this.nodes.values())
      .filter(node => node.healthy).length;
    
    PerformanceMonitor.recordMetric('healthy_nodes', healthyNodeCount);
    PerformanceMonitor.recordMetric('total_nodes', this.nodes.size);
    PerformanceMonitor.recordMetric('health_ratio', 
      healthyNodeCount / this.nodes.size
    );
  }

  public getCurrentLoad(): number {
    let totalConnections = 0;
    let totalCapacity = 0;

    this.nodes.forEach(node => {
      if (node.healthy) {
        totalConnections += node.activeConnections;
        totalCapacity += node.weight * 100; // Assume each weight unit represents 100 connections
      }
    });

    return totalCapacity > 0 ? totalConnections / totalCapacity : 1;
  }

  public getHealthyNodeCount(): number {
    return Array.from(this.nodes.values()).filter(node => node.healthy).length;
  }

  public getNodes(): Node[] {
    return Array.from(this.nodes.values());
  }

  public updateConfig(config: Partial<LoadBalancerConfig>): void {
    const oldConfig = this.config;
    this.config = {
      ...this.config,
      ...config,
    };

    // Restart health checks if interval changed
    if (config.healthCheckInterval !== undefined && 
        config.healthCheckInterval !== oldConfig.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.startHealthChecks();
    }

    devLogger.info('Load balancer configuration updated', {
      oldConfig,
      newConfig: this.config,
    });
  }

  public cleanup(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
    this.nodes.clear();
  }
} 
