export class SemanticMatcher {
  async calculateSimilarity(embedding1: number[], embedding2: number[]): Promise<number> {
    if (embedding1.length !== embedding2.length) {
      throw new Error('Embeddings must have the same length');
    }

    // Calculate cosine similarity
    const dotProduct = embedding1.reduce((sum, val, i) => sum + val * embedding2[i], 0);
    const magnitude1 = Math.sqrt(embedding1.reduce((sum, val) => sum + val * val, 0));
    const magnitude2 = Math.sqrt(embedding2.reduce((sum, val) => sum + val * val, 0));

    if (magnitude1 === 0 || magnitude2 === 0) {return 0;}
    return dotProduct / (magnitude1 * magnitude2);
  }

  groupBySimilarity(nodes: BeliefNode[]): Map<string, Set<string>> {
    const groups = new Map<string, Set<string>>();
    const threshold = 0.7;

    nodes.forEach(node => {
      const group = new Set<string>();
      group.add(node.id);

      nodes.forEach(otherNode => {
        if (node.id !== otherNode.id && this.areSemanticallySimilar(node, otherNode, threshold)) {
          group.add(otherNode.id);
        }
      });

      if (group.size > 1) {
        groups.set(node.id, group);
      }
    });

    return this.mergeOverlappingGroups(groups);
  }

  private areSemanticallySimilar(node1: BeliefNode, node2: BeliefNode, threshold: number): boolean {
    // Simple implementation - could be enhanced with more sophisticated semantic analysis
    const commonWords = this.getCommonWords(node1.content, node2.content);
    const totalWords = this.getUniqueWords(node1.content, node2.content);
    return commonWords / totalWords > threshold;
  }

  private getCommonWords(text1: string, text2: string): number {
    const words1 = new Set(this.tokenize(text1));
    const words2 = new Set(this.tokenize(text2));
    return [...words1].filter(word => words2.has(word)).length;
  }

  private getUniqueWords(text1: string, text2: string): number {
    const words1 = new Set(this.tokenize(text1));
    const words2 = new Set(this.tokenize(text2));
    return new Set([...words1, ...words2]).size;
  }

  private tokenize(text: string): string[] {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 0);
  }

  private mergeOverlappingGroups(groups: Map<string, Set<string>>): Map<string, Set<string>> {
    let merged = true;
    while (merged) {
      merged = false;
      const entries = Array.from(groups.entries());

      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          const [id1, group1] = entries[i];
          const [id2, group2] = entries[j];

          // Check for overlap
          const hasOverlap = Array.from(group1).some(id => group2.has(id));
          if (hasOverlap) {
            // Merge groups
            const mergedGroup = new Set([...group1, ...group2]);
            groups.set(id1, mergedGroup);
            groups.delete(id2);
            merged = true;
            break;
          }
        }
        if (merged) {break;}
      }
    }

    return groups;
  }
} 