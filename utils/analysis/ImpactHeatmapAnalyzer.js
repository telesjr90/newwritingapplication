"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImpactHeatmapAnalyzer = void 0;
class ImpactHeatmapAnalyzer {
    constructor() {
        this.minResolution = 10;
        this.maxResolution = 50;
        this.intensityThreshold = 0.3;
    }
    async generateHeatmap(beliefs, relations, dimensions) {
        // Validate and normalize dimensions
        const normalizedDimensions = this.normalizeDimensions(dimensions);
        // Calculate optimal resolution
        const resolution = this.calculateOptimalResolution(beliefs.length);
        // Generate heatmap grid
        const cells = await this.generateHeatmapCells(beliefs, relations, normalizedDimensions, resolution);
        // Calculate hotspots
        const hotspots = this.identifyHotspots(cells);
        return {
            dimensions: normalizedDimensions,
            cells,
            metadata: {
                resolution,
                maxIntensity: Math.max(...cells.map(cell => cell.intensity)),
                hotspots
            }
        };
    }
    normalizeDimensions(dimensions) {
        return {
            x: this.normalizeDimension(dimensions.x),
            y: this.normalizeDimension(dimensions.y)
        };
    }
    normalizeDimension(dimension) {
        const [min, max] = dimension.range;
        const range = [
            Math.min(min, max),
            Math.max(min, max)
        ];
        return {
            ...dimension,
            range,
            labels: dimension.labels.slice().sort(),
            scale: dimension.scale || 'LINEAR'
        };
    }
    calculateOptimalResolution(beliefCount) {
        // Calculate resolution based on belief density
        const baseResolution = Math.ceil(Math.sqrt(beliefCount * 2));
        // Clamp to valid range
        return Math.max(this.minResolution, Math.min(this.maxResolution, baseResolution));
    }
    async generateHeatmapCells(beliefs, relations, dimensions, resolution) {
        const cells = [];
        const cellSize = {
            x: (dimensions.x.range[1] - dimensions.x.range[0]) / resolution,
            y: (dimensions.y.range[1] - dimensions.y.range[0]) / resolution
        };
        // Generate grid cells
        for (let i = 0; i < resolution; i++) {
            for (let j = 0; j < resolution; j++) {
                const x = dimensions.x.range[0] + (i + 0.5) * cellSize.x;
                const y = dimensions.y.range[0] + (j + 0.5) * cellSize.y;
                const cellBeliefs = this.findBeliefsInCell(beliefs, x, y, cellSize, dimensions);
                if (cellBeliefs.length > 0) {
                    cells.push(await this.createHeatmapCell(x, y, cellBeliefs, relations));
                }
            }
        }
        return this.normalizeIntensities(cells);
    }
    findBeliefsInCell(beliefs, x, y, cellSize, dimensions) {
        return beliefs.filter(belief => {
            const beliefX = this.getBeliefDimensionValue(belief, dimensions.x);
            const beliefY = this.getBeliefDimensionValue(belief, dimensions.y);
            return (Math.abs(beliefX - x) <= cellSize.x / 2 &&
                Math.abs(beliefY - y) <= cellSize.y / 2);
        });
    }
    async createHeatmapCell(x, y, cellBeliefs, relations) {
        const value = await this.calculateCellValue(cellBeliefs, relations);
        const intensity = await this.calculateCellIntensity(cellBeliefs, relations);
        const dominantBelief = this.findDominantBelief(cellBeliefs, relations);
        return {
            x,
            y,
            value,
            beliefs: cellBeliefs.map(belief => belief.id),
            intensity,
            metadata: {
                dominantBelief,
                interactionCount: this.countInteractions(cellBeliefs, relations),
                stability: await this.calculateCellStability(cellBeliefs, relations)
            }
        };
    }
    identifyHotspots(cells) {
        const hotspots = [];
        // Find local maxima
        cells.forEach(cell => {
            if (cell.intensity >= this.intensityThreshold) {
                const isLocalMaximum = this.isLocalMaximum(cell, cells);
                if (isLocalMaximum) {
                    hotspots.push({
                        center: [cell.x, cell.y],
                        radius: this.calculateHotspotRadius(cell, cells),
                        intensity: cell.intensity
                    });
                }
            }
        });
        return this.mergeOverlappingHotspots(hotspots);
    }
    // Helper methods with placeholder implementations
    getBeliefDimensionValue(belief, dimension) {
        // Implement dimension value extraction
        return 0;
    }
    async calculateCellValue(beliefs, relations) {
        // Implement cell value calculation
        return 0.5;
    }
    async calculateCellIntensity(beliefs, relations) {
        // Implement intensity calculation
        return 0.7;
    }
    findDominantBelief(beliefs, relations) {
        // Implement dominant belief identification
        return beliefs[0]?.id || '';
    }
    countInteractions(beliefs, relations) {
        // Implement interaction counting
        return 0;
    }
    async calculateCellStability(beliefs, relations) {
        // Implement stability calculation
        return 0.8;
    }
    isLocalMaximum(cell, cells) {
        // Implement local maximum detection
        return true;
    }
    calculateHotspotRadius(cell, cells) {
        // Implement radius calculation
        return 1.0;
    }
    mergeOverlappingHotspots(hotspots) {
        // Implement hotspot merging
        return hotspots;
    }
    normalizeIntensities(cells) {
        const maxIntensity = Math.max(...cells.map(cell => cell.intensity));
        return cells.map(cell => ({
            ...cell,
            intensity: cell.intensity / maxIntensity
        }));
    }
}
exports.ImpactHeatmapAnalyzer = ImpactHeatmapAnalyzer;
