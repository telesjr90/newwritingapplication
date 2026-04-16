import { EmotionAnalyzer } from '@/utils/emotionAnalyzer';
import { NLPProcessor } from '@/utils/nlp/processor';
import { RelationshipAnalyzer } from '@/utils/relationshipAnalyzer';

interface GroupMember {
  id: string;
  name: string;
  role: string;
}

interface Group {
  id: string;
  members: GroupMember[];
  cohesion: number;
}

interface Entity {
  name: string;
  type: string;
  salience: number;
}

interface EntitySentiment {
  name: string;
  sentiment?: {
    score: number;
    magnitude: number;
  };
}

interface Relationship {
  character1Id: string;
  character2Id: string;
  type: string;
  strength: number;
  dynamics: {
    balance: number;
    tension: number;
    stability: number;
  };
}

interface RelationshipData {
  relationships: Relationship[];
}

interface EmotionalState {
  emotionalProfile: {
    dominantEmotion: string;
    intensity: number;
    stability: number;
  };
}

interface GroupDynamics {
  groupId: string;
  hierarchy: {
    structure: string;
    powerDistribution: {
      centralization: number;
      distribution: string;
    };
    roles: Array<{
      memberId: string;
      role: string;
      influence: number;
    }>;
  };
  interaction: {
    density: number;
    patterns: {
      collaborative: number;
      conflictual: number;
      neutral: number;
    };
    quality: number;
  };
  stability: number;
}

interface GroupCohesion {
  groupId: string;
  factors: {
    socialBonds: {
      strength: number;
      quality: number;
    };
    taskCohesion: number;
    groupPride: number;
  };
  strength: number;
  emotionalBond: {
    type: string;
    intensity: number;
    stability: number;
  };
}

interface GroupAnalysis {
  summary: {
    totalGroups: number;
    averageSize: number;
    dominantStructure: string;
    overallCohesion: number;
  };
  patterns: {
    structuralPatterns: {
      hierarchical: number;
      balanced: number;
      flat: number;
    };
    interactionPatterns: {
      highDensity: number;
      mediumDensity: number;
      lowDensity: number;
    };
    stabilityPatterns: {
      stable: number;
      moderate: number;
      unstable: number;
    };
  };
  recommendations: string[];
}

export class GroupAnalyzer {
  private nlp: NLPProcessor;
  private emotionAnalyzer: EmotionAnalyzer;
  private relationshipAnalyzer: RelationshipAnalyzer;

  constructor() {
    this.nlp = new NLPProcessor();
    this.emotionAnalyzer = new EmotionAnalyzer();
    this.relationshipAnalyzer = new RelationshipAnalyzer();
  }

  async analyzeGroup(text: string) {
    const entities = await this.nlp.analyzeEntities(text);
    const entitySentiments = await this.nlp.analyzeEntitySentiment(text);
    const emotionalState =
      await this.emotionAnalyzer.analyzeEmotionalState(text);
    const relationships =
      await this.relationshipAnalyzer.analyzeRelationships(text);

    const groups = this.identifyGroups(entities, entitySentiments);
    const dynamics = this.analyzeGroupDynamics(groups, relationships);
    const cohesion = this.analyzeCohesion(
      groups,
      relationships,
      emotionalState
    );

    return {
      groups,
      dynamics,
      cohesion,
      analysis: this.generateGroupAnalysis(groups, dynamics, cohesion),
    };
  }

  private identifyGroups(
    entities: Entity[],
    entitySentiments: EntitySentiment[]
  ): Group[] {
    const characters = entities.filter(entity => entity.type === 'PERSON');
    const groups: Group[] = [];

    // Identify primary groups based on sentiment similarity
    const sentimentThreshold = 0.3;
    const processedCharacters = new Set<string>();

    characters.forEach(char1 => {
      if (processedCharacters.has(char1.name)) {return;}

      const groupMembers: GroupMember[] = [
        {
          id: Math.random().toString(36).substr(2, 9),
          name: char1.name,
          role: this.determineGroupRole(char1),
        },
      ];

      const char1Sentiment =
        entitySentiments.find(s => s.name === char1.name)?.sentiment?.score ||
        0;

      characters.forEach(char2 => {
        if (char1 === char2 || processedCharacters.has(char2.name)) {return;}

        const char2Sentiment =
          entitySentiments.find(s => s.name === char2.name)?.sentiment?.score ||
          0;
        if (Math.abs(char1Sentiment - char2Sentiment) <= sentimentThreshold) {
          groupMembers.push({
            id: Math.random().toString(36).substr(2, 9),
            name: char2.name,
            role: this.determineGroupRole(char2),
          });
          processedCharacters.add(char2.name);
        }
      });

      if (groupMembers.length > 1) {
        groups.push({
          id: Math.random().toString(36).substr(2, 9),
          members: groupMembers,
          cohesion: this.calculateInitialCohesion(
            groupMembers,
            entitySentiments
          ),
        });
      }
      processedCharacters.add(char1.name);
    });

    return groups;
  }

  private determineGroupRole(character: Entity): string {
    const prominence = character.salience;
    if (prominence > 0.5) {return 'leader';}
    if (prominence > 0.3) {return 'key member';}
    return 'member';
  }

  private calculateInitialCohesion(
    members: GroupMember[],
    entitySentiments: EntitySentiment[]
  ): number {
    const sentiments = members.map(
      member =>
        entitySentiments.find(s => s.name === member.name)?.sentiment?.score ||
        0
    );

    const mean = sentiments.reduce((sum, s) => sum + s, 0) / sentiments.length;
    const variance =
      sentiments.reduce((sum, s) => sum + Math.pow(s - mean, 2), 0) /
      sentiments.length;

    return 1 - Math.min(variance, 1);
  }

  private analyzeGroupDynamics(
    groups: Group[],
    relationships: RelationshipData
  ): GroupDynamics[] {
    return groups.map(group => ({
      groupId: group.id,
      hierarchy: this.analyzeHierarchy(group, relationships),
      interaction: this.analyzeInteraction(group, relationships),
      stability: this.assessGroupStability(group, relationships),
    }));
  }

  private analyzeHierarchy(group: Group, relationships: RelationshipData) {
    const memberRelationships = relationships.relationships.filter(
      relationship =>
        group.members.some(m => m.id === relationship.character1Id) &&
        group.members.some(m => m.id === relationship.character2Id)
    );

    return {
      structure: this.determineHierarchyStructure(memberRelationships),
      powerDistribution: this.analyzePowerDistribution(
        group.members,
        memberRelationships
      ),
      roles: this.identifyHierarchicalRoles(group.members, memberRelationships),
    };
  }

  private determineHierarchyStructure(relationships: Relationship[]): string {
    const averageStrength =
      relationships.reduce((sum, rel) => sum + rel.strength, 0) /
      relationships.length;
    if (averageStrength > 0.7) {return 'flat';}
    if (averageStrength > 0.4) {return 'balanced';}
    return 'hierarchical';
  }

  private analyzePowerDistribution(
    members: GroupMember[],
    relationships: Relationship[]
  ) {
    const powerScores = new Map<string, number>();

    members.forEach(member => {
      const relatedStrength = relationships
        .filter(
          rel =>
            rel.character1Id === member.id || rel.character2Id === member.id
        )
        .reduce((sum, rel) => sum + rel.strength, 0);

      powerScores.set(member.id, relatedStrength);
    });

    const scores = Array.from(powerScores.values());
    const variance = this.calculateVariance(scores);

    return {
      centralization: variance / Math.max(...scores),
      distribution: this.categorizePowerDistribution(variance),
    };
  }

  private calculateVariance(numbers: number[]): number {
    const mean = numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
    const squareDiffs = numbers.map(num => Math.pow(num - mean, 2));
    return squareDiffs.reduce((sum, diff) => sum + diff, 0) / numbers.length;
  }

  private categorizePowerDistribution(variance: number): string {
    if (variance < 0.1) {return 'egalitarian';}
    if (variance < 0.3) {return 'balanced';}
    return 'centralized';
  }

  private identifyHierarchicalRoles(
    members: GroupMember[],
    relationships: Relationship[]
  ) {
    return members.map(member => ({
      memberId: member.id,
      role: member.role,
      influence: this.calculateMemberInfluence(member, relationships),
    }));
  }

  private calculateMemberInfluence(
    member: GroupMember,
    relationships: Relationship[]
  ): number {
    const memberRelationships = relationships.filter(
      rel => rel.character1Id === member.id || rel.character2Id === member.id
    );

    return memberRelationships.length > 0
      ? memberRelationships.reduce((sum, rel) => sum + rel.strength, 0) /
          memberRelationships.length
      : 0;
  }

  private analyzeInteraction(group: Group, relationships: RelationshipData) {
    const memberRelationships = relationships.relationships.filter(
      relationship =>
        group.members.some(m => m.id === relationship.character1Id) &&
        group.members.some(m => m.id === relationship.character2Id)
    );

    return {
      density: this.calculateInteractionDensity(
        group.members,
        memberRelationships
      ),
      patterns: this.identifyInteractionPatterns(memberRelationships),
      quality: this.assessInteractionQuality(memberRelationships),
    };
  }

  private calculateInteractionDensity(
    members: GroupMember[],
    relationships: Relationship[]
  ): number {
    const maxPossibleRelationships =
      (members.length * (members.length - 1)) / 2;
    return relationships.length / maxPossibleRelationships;
  }

  private identifyInteractionPatterns(relationships: Relationship[]) {
    return {
      collaborative: relationships.filter(r => r.type === 'allied').length,
      conflictual: relationships.filter(r => r.type === 'antagonistic').length,
      neutral: relationships.filter(r => r.type === 'neutral').length,
    };
  }

  private assessInteractionQuality(relationships: Relationship[]): number {
    return relationships.length > 0
      ? relationships.reduce((sum, rel) => sum + rel.strength, 0) /
          relationships.length
      : 0;
  }

  private assessGroupStability(
    group: Group,
    relationships: RelationshipData
  ): number {
    const memberRelationships = relationships.relationships.filter(
      relationship =>
        group.members.some(m => m.id === relationship.character1Id) &&
        group.members.some(m => m.id === relationship.character2Id)
    );

    const cohesionFactor = group.cohesion;
    const stabilityFactors = memberRelationships.map(
      rel => rel.dynamics.stability
    );

    return stabilityFactors.length > 0
      ? (cohesionFactor +
          stabilityFactors.reduce((sum, f) => sum + f, 0) /
            stabilityFactors.length) /
          2
      : cohesionFactor;
  }

  private analyzeCohesion(
    groups: Group[],
    relationships: RelationshipData,
    emotionalState: EmotionalState
  ): GroupCohesion[] {
    return groups.map(group => ({
      groupId: group.id,
      factors: this.analyzeCohesionFactors(group, relationships),
      strength: this.calculateCohesionStrength(group, relationships),
      emotionalBond: this.assessEmotionalBond(group, emotionalState),
    }));
  }

  private analyzeCohesionFactors(
    group: Group,
    relationships: RelationshipData
  ) {
    const memberRelationships = relationships.relationships.filter(
      relationship =>
        group.members.some(m => m.id === relationship.character1Id) &&
        group.members.some(m => m.id === relationship.character2Id)
    );

    return {
      socialBonds: this.analyzeSocialBonds(memberRelationships),
      taskCohesion: this.calculateTaskCohesion(group, memberRelationships),
      groupPride: this.assessGroupPride(group, memberRelationships),
    };
  }

  private analyzeSocialBonds(relationships: Relationship[]) {
    return {
      strength:
        relationships.reduce((sum, rel) => sum + rel.strength, 0) /
        relationships.length,
      quality:
        relationships.filter(rel => rel.type === 'allied').length /
        relationships.length,
    };
  }

  private calculateTaskCohesion(
    group: Group,
    relationships: Relationship[]
  ): number {
    return (
      (group.cohesion +
        relationships.reduce((sum, rel) => sum + rel.dynamics.balance, 0) /
          relationships.length) /
      2
    );
  }

  private assessGroupPride(
    group: Group,
    relationships: Relationship[]
  ): number {
    return (
      group.cohesion *
      (relationships.filter(rel => rel.type === 'allied').length /
        relationships.length)
    );
  }

  private calculateCohesionStrength(
    group: Group,
    relationships: RelationshipData
  ): number {
    const memberRelationships = relationships.relationships.filter(
      relationship =>
        group.members.some(m => m.id === relationship.character1Id) &&
        group.members.some(m => m.id === relationship.character2Id)
    );

    const relationshipStrength =
      memberRelationships.reduce((sum, rel) => sum + rel.strength, 0) /
      memberRelationships.length;
    return (group.cohesion + relationshipStrength) / 2;
  }

  private assessEmotionalBond(group: Group, emotionalState: EmotionalState) {
    return {
      type: emotionalState.emotionalProfile.dominantEmotion,
      intensity: emotionalState.emotionalProfile.intensity,
      stability: emotionalState.emotionalProfile.stability,
    };
  }

  private generateGroupAnalysis(
    groups: Group[],
    dynamics: GroupDynamics[],
    cohesion: GroupCohesion[]
  ): GroupAnalysis {
    return {
      summary: this.generateAnalysisSummary(groups, dynamics, cohesion),
      patterns: this.identifyGroupPatterns(groups, dynamics),
      recommendations: this.generateRecommendations(groups, dynamics, cohesion),
    };
  }

  private generateAnalysisSummary(
    groups: Group[],
    dynamics: GroupDynamics[],
    cohesion: GroupCohesion[]
  ) {
    return {
      totalGroups: groups.length,
      averageSize:
        groups.reduce((sum, g) => sum + g.members.length, 0) / groups.length,
      dominantStructure: this.identifyDominantStructure(dynamics),
      overallCohesion: this.calculateOverallCohesion(cohesion),
    };
  }

  private identifyDominantStructure(dynamics: GroupDynamics[]): string {
    const structures = dynamics.map(d => d.hierarchy.structure);
    return (
      structures
        .sort(
          (a, b) =>
            structures.filter(s => s === a).length -
            structures.filter(s => s === b).length
        )
        .pop() || 'undefined'
    );
  }

  private calculateOverallCohesion(cohesion: GroupCohesion[]): number {
    return cohesion.reduce((sum, c) => sum + c.strength, 0) / cohesion.length;
  }

  private identifyGroupPatterns(groups: Group[], dynamics: GroupDynamics[]) {
    return {
      structuralPatterns: this.analyzeStructuralPatterns(groups, dynamics),
      interactionPatterns: this.analyzeInteractionPatterns(dynamics),
      stabilityPatterns: this.analyzeStabilityPatterns(dynamics),
    };
  }

  private analyzeStructuralPatterns(
    groups: Group[],
    dynamics: GroupDynamics[]
  ) {
    return {
      hierarchical: dynamics.filter(
        d => d.hierarchy.structure === 'hierarchical'
      ).length,
      balanced: dynamics.filter(d => d.hierarchy.structure === 'balanced')
        .length,
      flat: dynamics.filter(d => d.hierarchy.structure === 'flat').length,
    };
  }

  private analyzeInteractionPatterns(dynamics: GroupDynamics[]) {
    return {
      highDensity: dynamics.filter(d => d.interaction.density > 0.7).length,
      mediumDensity: dynamics.filter(
        d => d.interaction.density > 0.3 && d.interaction.density <= 0.7
      ).length,
      lowDensity: dynamics.filter(d => d.interaction.density <= 0.3).length,
    };
  }

  private analyzeStabilityPatterns(dynamics: GroupDynamics[]) {
    return {
      stable: dynamics.filter(d => d.stability > 0.7).length,
      moderate: dynamics.filter(d => d.stability > 0.3 && d.stability <= 0.7)
        .length,
      unstable: dynamics.filter(d => d.stability <= 0.3).length,
    };
  }

  private generateRecommendations(
    groups: Group[],
    dynamics: GroupDynamics[],
    cohesion: GroupCohesion[]
  ): string[] {
    const recommendations: string[] = [];

    if (groups.some(g => g.members.length < 3)) {
      recommendations.push(
        'Consider developing smaller groups into more substantial units'
      );
    }

    if (dynamics.every(d => d.hierarchy.structure === 'hierarchical')) {
      recommendations.push(
        'Consider introducing more balanced group structures'
      );
    }

    if (cohesion.some(c => c.strength < 0.3)) {
      recommendations.push(
        'Consider strengthening group cohesion through shared experiences or goals'
      );
    }

    return recommendations;
  }
}
