"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceOptimizer = void 0;

const isBrowser = typeof window !== 'undefined' && typeof window.document !== 'undefined';

class ResourceOptimizer {
    constructor(config = {}) {
        if (!isBrowser) {
            console.warn('ResourceOptimizer: Not running in browser environment, some features will be disabled');
            return;
        }

        this.gcInterval = null;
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

    initializeOptimizer() {
        if (!isBrowser) return;
        this.setupIntersectionObserver();
        this.startGarbageCollection();
    }

    setupIntersectionObserver() {
        if (!isBrowser || !window.IntersectionObserver) {
            console.warn('IntersectionObserver not available');
            return;
        }

        this.intersectionObserver = new IntersectionObserver((entries) => this.handleIntersection(entries), {
            rootMargin: `${this.config.lazyLoadDistance}px`,
            threshold: this.config.preloadThreshold
        });
    }

    startGarbageCollection() {
        this.gcInterval = setInterval(() => {
            this.collectGarbage();
        }, this.config.garbageCollectionInterval);
    }

    async loadResource(url, type, options = {}) {
        const id = this.generateResourceId(url);
        if (this.resources.has(id)) {
            const resource = this.resources.get(id);
            resource.lastAccessed = Date.now();
            return;
        }
        const resource = {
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

    async queueResourceLoad(resource) {
        if (this.loadQueue.size >= this.config.maxConcurrentLoads) {
            await this.waitForLoadSlot();
        }
        this.loadQueue.add(resource.id);
        try {
            await this.loadResourceContent(resource);
        }
        finally {
            this.loadQueue.delete(resource.id);
        }
    }

    async loadResourceContent(resource) {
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
        }
        catch (error) {
            resource.status = 'error';
            resource.metadata.error = error;
            throw error;
        }
    }

    async loadImage(resource) {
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

    async loadScript(resource) {
        const script = document.createElement('script');
        script.src = resource.url;
        return new Promise((resolve, reject) => {
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    async loadStyle(resource) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = resource.url;
        return new Promise((resolve, reject) => {
            link.onload = resolve;
            link.onerror = reject;
            document.head.appendChild(link);
        });
    }

    async loadFont(resource) {
        const font = new FontFace('CustomFont', `url(${resource.url})`);
        await font.load();
        document.fonts.add(font);
    }

    async loadData(resource) {
        const response = await fetch(resource.url);
        const data = await response.blob();
        resource.size = data.size;
    }

    estimateImageSize(img) {
        return (img.width * img.height * 4) + 8192; // Rough estimate: 4 bytes per pixel + overhead
    }

    async waitForLoadSlot() {
        return new Promise(resolve => {
            const checkSlot = () => {
                if (this.loadQueue.size < this.config.maxConcurrentLoads) {
                    resolve();
                }
                else {
                    setTimeout(checkSlot, 100);
                }
            };
            checkSlot();
        });
    }

    handleIntersection(entries) {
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

    observeElement(element) {
        this.intersectionObserver.observe(element);
    }

    async collectGarbage() {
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

    generateResourceId(url) {
        return `${url}-${Date.now()}`;
    }

    getResourceStats() {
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

    dispose() {
        if (this.gcInterval) {
            clearInterval(this.gcInterval);
            this.gcInterval = null;
        }
        this.intersectionObserver.disconnect();
        this.resources.clear();
        this.loadQueue.clear();
    }
}

exports.ResourceOptimizer = ResourceOptimizer;
