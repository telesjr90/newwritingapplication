import { CustomNarrativeFramework, NarrativeElement } from '@/utils/types/customNarrativeFramework';
import { DramaticaStoryStructure, ThroughlineAnalysis } from '@/utils/types/dramatica';

interface FrameworkMapping {
    elementToDramatica: Map<string, string>;
    dramaticaToElement: Map<string, string>;
}

export class FrameworkIntegrator {
    private mapping: FrameworkMapping;

    constructor(framework: CustomNarrativeFramework) {
        this.mapping = this.createMapping(framework);
    }

    private createMapping(framework: CustomNarrativeFramework): FrameworkMapping {
        const elementToDramatica = new Map<string, string>();
        const dramaticaToElement = new Map<string, string>();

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

    private findMatchingDramaticaConcept(element: NarrativeElement): string | null {
        // Use NLP to find closest matching Dramatica concept
        const concepts = this.analyzeConcept(element.description);
        return this.findBestMatch(concepts);
    }

    public translateToDramatica(customAnalysis: any): DramaticaStoryStructure {
        return {
            throughlines: this.mapThroughlines(customAnalysis),
            storyPoints: this.mapStoryPoints(customAnalysis),
            dramaticaQuad: this.mapQuad(customAnalysis)
        };
    }

    public translateFromDramatica(dramaticaAnalysis: DramaticaStoryStructure): any {
        // Convert Dramatica analysis back to custom framework format
        return {
            elements: this.mapDramaticaToCustom(dramaticaAnalysis),
            relationships: this.mapRelationshipsToCustom(dramaticaAnalysis)
        };
    }
} 
