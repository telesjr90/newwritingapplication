"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeOutline = void 0;
const analyzeOutline = (outline) => {
    const feedback = [];
    // Example checks for feedback
    if (outline.acts.length < 3) {
        feedback.push('Consider adding more acts to enhance the story structure.');
    }
    outline.acts.forEach((act) => {
        if (act.scenes.length < 2) {
            feedback.push(`Act "${act.title}" has too few scenes. Consider adding more.`);
        }
    });
    // Additional checks can be added here
    return feedback;
};
exports.analyzeOutline = analyzeOutline;
