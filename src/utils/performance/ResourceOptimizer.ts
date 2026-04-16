interface ResourceConfig {
  maxConcurrentLoads: number;
  preloadThreshold: number;
  cacheSize: number;
  optimizeImages: boolean;
  lazyLoadDistance: number;
  garbageCollectionInterval: number;
}

interface Resource {
  id: string;
  type: 'image' | 'script' | 'style' | 'font' | 'data';
  url: string;
  size: number;
  lastAccessed: number;
  loadTime: number;
  status: 'idle' | 'loading' | 'loaded' | 'error';
  priority: number;
  metadata: Record<string, any>;
}

export class ResourceOptimizer {
  private config: ResourceConfig;
  private resources: Map<string, Resource>;
  private loadQueue: Set<string>;
  private gcInterval: NodeJS.Timer | null = null;
  private intersectionObserver: IntersectionObserver;

  constructor(config: Partial<ResourceConfig> = {}) {
    this.config = {
      maxConcurrentLoads: 6,
      preloadThreshold: 0.8,
      cacheSize: 50 * 1024 * 1024, // 50MB
      optimizeImages: true,
      lazyLoadDistance: 100, // pixels
      garbageCollectionInterval: 60000, // 1 minute
      ...config
    };

    this.resources = new Map();
    this.loadQueue = new Set();
    this.initializeOptimizer();
  }

  private initializeOptimizer(): void {
    this.setupIntersectionObserver();
    this.startGarbageCollection();
  }

  private setupIntersectionObserver(): void {
    this.intersectionObserver = new IntersectionObserver(
      (entries) => this.handleIntersection(entries),
      {
        rootMargin: `${this.config.lazyLoadDistance}px`,
        threshold: this.config.preloadThreshold
      }
    );
  }

  private startGarbageCollection(): void {
    this.gcInterval = setInterval(() => {
      this.collectGarbage();
    }, this.config.garbageCollectionInterval);
  }

  async loadResource(
    url: string,
    type: Resource['type'],
    options: {
      priority?: number;
      metadata?: Record<string, any>;
    } = {}
  ): Promise<void> {
    const id = this.generateResourceId(url);
    
    if (this.resources.has(id)) {
      const resource = this.resources.get(id)!;
      resource.lastAccessed = Date.now();
      return;
    }

    const resource: Resource = {
      id,
      type,
      url,
      size: 0,
      lastAccessed: Date.now(),
      loadTime: 0,
      status: 'idle',
      priority: options.priority || 0,
      metadata: options.metadata || {}
    };

    this.resources.set(id, resource);
    await this.queueResourceLoad(resource);
  }

  private async queueResourceLoad(resource: Resource): Promise<void> {
    if (this.loadQueue.size >= this.config.maxConcurrentLoads) {
      await this.waitForLoadSlot();
    }

    this.loadQueue.add(resource.id);
    try {
      await this.loadResourceContent(resource);
    } finally {
      this.loadQueue.delete(resource.id);
    }
  }

  private async loadResourceContent(resource: Resource): Promise<void> {
    const startTime = performance.now();
    resource.status = 'loading';

    try {
      switch (resource.type) {
        case 'image':
          await this.loadImage(resource);
          break;
        case 'script':
          await this.loadScript(resource);
          break;
        case 'style':
          await this.loadStyle(resource);
          break;
        case 'font':
          await this.loadFont(resource);
          break;
        case 'data':
          await this.loadData(resource);
          break;
      }

      resource.status = 'loaded';
      resource.loadTime = performance.now() - startTime;
    } catch (error) {
      resource.status = 'error';
      resource.metadata.error = error;
      throw error;
    }
  }

  private async loadImage(resource: Resource): Promise<void> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resource.size = this.estimateImageSize(img);
        resolve();
      };
      img.onerror = reject;
      img.src = resource.url;
    });
  }

  private async loadScript(resource: Resource): Promise<void> {
    const script = document.createElement('script');
    script.src = resource.url;
    return new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  private async loadStyle(resource: Resource): Promise<void> {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = resource.url;
    return new Promise((resolve, reject) => {
      link.onload = resolve;
      link.onerror = reject;
      document.head.appendChild(link);
    });
  }

  private async loadFont(resource: Resource): Promise<void> {
    const font = new FontFace('CustomFont', `url(${resource.url})`);
    await font.load();
    document.fonts.add(font);
  }

  private async loadData(resource: Resource): Promise<void> {
    const response = await fetch(resource.url);
    const data = await response.blob();
    resource.size = data.size;
  }

  private estimateImageSize(img: HTMLImageElement): number {
    return (img.width * img.height * 4) + 8192; // Rough estimate: 4 bytes per pixel + overhead
  }

  private async waitForLoadSlot(): Promise<void> {
    return new Promise(resolve => {
      const checkSlot = () => {
        if (this.loadQueue.size < this.config.maxConcurrentLoads) {
          resolve();
        } else {
          setTimeout(checkSlot, 100);
        }
      };
      checkSlot();
    });
  }

  private handleIntersection(entries: IntersectionObserverEntry[]): void {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const url = entry.target.getAttribute('data-src');
        if (url) {
          this.loadResource(url, 'image', { priority: 1 });
          this.intersectionObserver.unobserve(entry.target);
        }
      }
    });
  }

  observeElement(element: Element): void {
    this.intersectionObserver.observe(element);
  }

  private async collectGarbage(): Promise<void> {
    let totalSize = 0;
    const now = Date.now();
    const entries = Array.from(this.resources.entries());

    // Sort by last accessed time
    entries.sort((a, b) => a[1].lastAccessed - b[1].lastAccessed);

    for (const [id, resource] of entries) {
      totalSize += resource.size;

      // Remove old resources if we're over the cache size limit
      if (totalSize > this.config.cacheSize) {
        this.resources.delete(id);
        continue;
      }

      // Remove resources not accessed in the last hour
      if (now - resource.lastAccessed > 3600000) {
        this.resources.delete(id);
      }
    }
  }

  private generateResourceId(url: string): string {
    return `${url}-${Date.now()}`;
  }

  getResourceStats(): {
    totalSize: number;
    count: number;
    loading: number;
    loaded: number;
    errors: number;
  } {
    let totalSize = 0;
    let loading = 0;
    let loaded = 0;
    let errors = 0;

    this.resources.forEach(resource => {
      totalSize += resource.size;
      switch (resource.status) {
        case 'loading':
          loading++;
          break;
        case 'loaded':
          loaded++;
          break;
        case 'error':
          errors++;
          break;
      }
    });

    return {
      totalSize,
      count: this.resources.size,
      loading,
      loaded,
      errors
    };
  }

  dispose(): void {
    if (this.gcInterval) {
      clearInterval(this.gcInterval);
      this.gcInterval = null;
    }

    this.intersectionObserver.disconnect();
    this.resources.clear();
    this.loadQueue.clear();
  }
} 