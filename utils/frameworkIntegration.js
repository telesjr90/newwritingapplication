"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FrameworkIntegrator = void 0;
class FrameworkIntegrator {
    constructor(framework) {
        this.mapping = this.createMapping(framework);
    }
    createMapping(framework) {
        const elementToDramatica = new Map();
        const dramaticaToElement = new Map();
        framework.elements.forEach(element => {
            // Map custom elements to closest Dramatica concepts
            const dramaticaConcept = this.findMatchingDramaticaConcept(element);
            if (dramaticaConcept) {
                elementToDramatica.set(element.id, dramaticaConcept);
                dramaticaToElement.set(dramaticaConcept, element.id);
            }
        });
        return { elementToDramatica, dramaticaToElement };
    }
    findMatchingDramaticaConcept(element) {
        // Use NLP to find closest matching Dramatica concept
        const concepts = this.analyzeConcept(element.description);
        return this.findBestMatch(concepts);
    }
    translateToDramatica(customAnalysis) {
        return {
            throughlines: this.mapThroughlines(customAnalysis),
            storyPoints: this.mapStoryPoints(customAnalysis),
            dramaticaQuad: this.mapQuad(customAnalysis)
        };
    }
    translateFromDramatica(dramaticaAnalysis) {
        // Convert Dramatica analysis back to custom framework format
        return {
            elements: this.mapDramaticaToCustom(dramaticaAnalysis),
            relationships: this.mapRelationshipsToCustom(dramaticaAnalysis)
        };
    }
}
exports.FrameworkIntegrator = FrameworkIntegrator;
