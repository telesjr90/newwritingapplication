"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPatternColor = void 0;
const getPatternColor = (type) => {
    const colors = {
        Problem: 'rgb(239, 68, 68)',
        Solution: 'rgb(34, 197, 94)',
        Symptom: 'rgb(234, 179, 8)',
        Response: 'rgb(59, 130, 246)',
        Catalyst: 'rgb(168, 85, 247)',
        Inhibitor: 'rgb(236, 72, 153)',
        // Dramatica-specific colors
        Universe: 'rgb(99, 102, 241)',
        Physics: 'rgb(16, 185, 129)',
        Psychology: 'rgb(244, 63, 94)',
        Mind: 'rgb(245, 158, 11)'
    };
    return colors[type] || 'rgb(156, 163, 175)';
};
exports.getPatternColor = getPatternColor;
