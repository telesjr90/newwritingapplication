export class MetricsAnalysis {
    static weightedAverage(metrics: number[], weights: number[]): number {
        if (metrics.length !== weights.length) {
            throw new Error('Metrics and weights arrays must be the same length');
        }

        const sum = metrics.reduce((acc, val, idx) => acc + val * weights[idx], 0);
        const weightSum = weights.reduce((acc, val) => acc + val, 0);

        return sum / weightSum;
    }

    static calculateTrend(values: number[]): {
        trend: 'increasing' | 'decreasing' | 'stable';
        rate: number;
    } {
        if (values.length < 2) {
            return { trend: 'stable', rate: 0 };
        }

        const changes = values.slice(1).map((val, idx) => val - values[idx]);
        const averageChange = changes.reduce((acc, val) => acc + val, 0) / changes.length;

        return {
            trend: averageChange > 0.05 ? 'increasing' : 
                   averageChange < -0.05 ? 'decreasing' : 'stable',
            rate: Math.abs(averageChange)
        };
    }

    static normalizeScore(
        value: number,
        min: number,
        max: number,
        weight: number = 1
    ): number {
        const normalized = ((value - min) / (max - min)) * 100;
        return Math.min(100, Math.max(0, normalized * weight));
    }
} 