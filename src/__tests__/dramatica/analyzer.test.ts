import { DramaticaAnalyzer } from '../../analysis/dramaticaAnalyzer';
import type { AnalyzedElement, AnalysisResult } from '../../types/dramatica';
import fs from 'fs';
import path from 'path';

describe('DramaticaAnalyzer with Prologue Text', () => {
  let analyzer: DramaticaAnalyzer;
  let prologueText: string;

  beforeAll(() => {
    prologueText = fs.readFileSync(
      path.join(__dirname, '../../../test-data/prologue.txt'),
      'utf-8'
    );
    analyzer = new DramaticaAnalyzer(prologueText);
  });

  describe('Character Analysis', () => {
    it('should identify main characters', () => {
      const characters = analyzer.identifyCharacters();
      
      expect(characters).toHaveLength(2);
      
      const dad = characters.find(c => c.name.toLowerCase().includes('dad'));
      const kid = characters.find(c => c.name.toLowerCase().includes('kid'));
      
      expect(dad).toBeDefined();
      expect(kid).toBeDefined();
      
      if (dad) {
        expect(dad.archetype).toBe('mentor');
        expect(dad.motivation.name).toBe('Protection');
        expect(dad.methodology.name).toBe('Teaching');
      }
    });

    it('should analyze character relationships', () => {
      const analysis = analyzer.analyze();
      
      expect(analysis.confidence).toBeGreaterThan(0.7);
      expect(analysis.relationships).toHaveLength(1);
      
      const relationship = analysis.relationships[0];
      expect(relationship.strength).toBeGreaterThan(0.7);
      expect(relationship.evidence).toHaveLength(2);
    });
  });

  describe('Story Structure Analysis', () => {
    it('should identify story structure', () => {
      const structure = analyzer.analyzeStructure();
      
      expect(structure.throughlines).toHaveLength(1);
      expect(structure.acts).toHaveLength(2);
      
      const mainThroughline = structure.throughlines[0];
      expect(mainThroughline.domain).toBe('relationship');
      expect(mainThroughline.concern).toBe('bonding');
    });

    it('should identify story elements', () => {
      const analysis = analyzer.analyze();
      
      expect(analysis.elements).toHaveLength(3);
      
      const elements = analysis.elements.map((e: AnalyzedElement) => e.element.name);
      expect(elements).toContain('Father-Daughter Bond');
    });

    it('should calculate reasonable confidence scores', () => {
      const analysis = analyzer.analyze();
      const structure = analyzer.analyzeStructure();
      
      expect(analysis.confidence).toBeGreaterThan(0.7);
      expect(analysis.confidence).toBeLessThan(1);
      
      analysis.elements.forEach((element: AnalyzedElement) => {
        expect(element.confidence).toBeGreaterThan(0.5);
        expect(element.confidence).toBeLessThan(1);
      });
    });
  });

  describe('Text Analysis Features', () => {
    it('should identify key story moments', () => {
      const analysis = analyzer.analyze();
      const elements = analysis.elements;
      
      const storyElements = elements.filter((e: AnalyzedElement) => 
        e.element.description.includes('story') ||
        e.element.description.includes('narrative')
      );
      
      expect(storyElements.length).toBeGreaterThan(0);
    });

    it('should recognize emotional context', () => {
      const analysis = analyzer.analyze();
      const elements = analysis.elements;
      
      const emotionalElements = elements.filter((e: AnalyzedElement) =>
        e.context.some((c: string) => 
          c.includes('laughed') ||
          c.includes('scared') ||
          c.includes('whine')
        )
      );
      
      expect(emotionalElements.length).toBeGreaterThan(0);
    });
  });
}); 