"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapStoryPoints = mapStoryPoints;
function mapStoryPoints(text, throughlines) {
    const storyPoints = [];
    // Split text into acts (using scene/chapter markers)
    const acts = splitIntoActs(text);
    acts.forEach((actText, actIndex) => {
        const actNumber = (actIndex + 1);
        // Find signposts (major story points)
        const signpost = identifySignpost(actText, throughlines, actNumber);
        if (signpost) {
            storyPoints.push(signpost);
        }
        // Find journeys (character development points)
        const journeys = identifyJourneys(actText, throughlines, actNumber);
        storyPoints.push(...journeys);
    });
    return storyPoints;
}
function identifySignpost(actText, throughlines, act) {
    // Implementation using NLP to identify major story beats
    // and map them to Dramatica story points
}
