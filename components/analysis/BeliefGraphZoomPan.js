"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.BeliefGraphZoomPan = void 0;
const d3 = __importStar(require("d3"));
class BeliefGraphZoomPan {
    constructor(renderer, config = {}) {
        this.currentTransform = d3.zoomIdentity;
        this.renderer = renderer;
        this.config = {
            minZoom: 0.1,
            maxZoom: 4,
            zoomSpeed: 0.1,
            enableMouseWheelZoom: true,
            enablePinchZoom: true,
            enablePan: true,
            smoothTransition: true,
            transitionDuration: 250,
            ...config
        };
        this.initializeZoomBehavior();
    }
    initializeZoomBehavior() {
        this.zoomBehavior = d3.zoom()
            .scaleExtent([this.config.minZoom, this.config.maxZoom])
            .on('zoom', (event) => {
            this.handleZoom(event);
        });
        if (!this.config.enableMouseWheelZoom) {
            this.zoomBehavior.filter(event => !event.type.includes('wheel'));
        }
        this.svg = this.renderer.getSvg();
        this.svg.call(this.zoomBehavior);
        // Add double-click to reset
        this.svg.on('dblclick.zoom', () => this.resetZoom());
    }
    handleZoom(event) {
        this.currentTransform = event.transform;
        // Apply transform to the main graph container
        this.svg.select('g.graph-container')
            .attr('transform', event.transform.toString());
        // Update renderer with new viewport parameters
        this.renderer.updateViewport({
            scale: event.transform.k,
            translate: [event.transform.x, event.transform.y]
        });
    }
    zoomTo(scale, center) {
        if (!this.svg)
            return;
        const targetTransform = center
            ? d3.zoomIdentity
                .translate(center[0], center[1])
                .scale(scale)
                .translate(-center[0], -center[1])
            : d3.zoomIdentity.scale(scale);
        if (this.config.smoothTransition) {
            this.svg.transition()
                .duration(this.config.transitionDuration)
                .call(this.zoomBehavior.transform, targetTransform);
        }
        else {
            this.svg.call(this.zoomBehavior.transform, targetTransform);
        }
    }
    panTo(x, y) {
        if (!this.svg || !this.config.enablePan)
            return;
        const transform = d3.zoomIdentity
            .translate(x, y)
            .scale(this.currentTransform.k);
        if (this.config.smoothTransition) {
            this.svg.transition()
                .duration(this.config.transitionDuration)
                .call(this.zoomBehavior.transform, transform);
        }
        else {
            this.svg.call(this.zoomBehavior.transform, transform);
        }
    }
    resetZoom() {
        if (!this.svg)
            return;
        if (this.config.smoothTransition) {
            this.svg.transition()
                .duration(this.config.transitionDuration)
                .call(this.zoomBehavior.transform, d3.zoomIdentity);
        }
        else {
            this.svg.call(this.zoomBehavior.transform, d3.zoomIdentity);
        }
    }
    zoomToFit(padding = 40) {
        if (!this.svg)
            return;
        const bounds = this.svg.select('g.graph-container').node()?.getBBox();
        if (!bounds)
            return;
        const fullWidth = this.svg.node()?.clientWidth || 0;
        const fullHeight = this.svg.node()?.clientHeight || 0;
        const width = bounds.width;
        const height = bounds.height;
        const scale = Math.min(fullWidth / (width + padding * 2), fullHeight / (height + padding * 2));
        const transform = d3.zoomIdentity
            .translate((fullWidth - width * scale) / 2 - bounds.x * scale, (fullHeight - height * scale) / 2 - bounds.y * scale)
            .scale(scale);
        if (this.config.smoothTransition) {
            this.svg.transition()
                .duration(this.config.transitionDuration)
                .call(this.zoomBehavior.transform, transform);
        }
        else {
            this.svg.call(this.zoomBehavior.transform, transform);
        }
    }
    getCurrentTransform() {
        return this.currentTransform;
    }
    enable() {
        this.svg?.call(this.zoomBehavior);
    }
    disable() {
        this.svg?.on('.zoom', null);
    }
    dispose() {
        this.disable();
        this.svg = null;
        this.zoomBehavior = null;
    }
}
exports.BeliefGraphZoomPan = BeliefGraphZoomPan;
