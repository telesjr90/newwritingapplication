import { Step, UserInteraction } from '../../types/navigation';

export interface SecurityMetrics {
  accessControlCoverage: number;
  authenticationCoverage: number;
  dataValidationCoverage: number;
  securityPatternCompliance: number;
  vulnerabilityScore: number;
}

export interface SecurityThresholds {
  accessControlCoverage: number;
  authenticationCoverage: number;
  dataValidationCoverage: number;
  securityPatternCompliance: number;
  vulnerabilityScore: number;
}

export interface SecurityResult {
  metrics: SecurityMetrics;
  thresholds: SecurityThresholds;
  violations: SecurityViolation[];
  recommendations: SecurityRecommendation[];
}

export interface SecurityViolation {
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  location?: {
    stepId?: string;
    interactionId?: string;
    pattern?: string;
  };
  details?: Record<string, any>;
}

export interface SecurityRecommendation {
  type: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  remediation: string;
  estimatedEffort: number;
}

export class PatternSecurity {
  private readonly defaultThresholds: SecurityThresholds = {
    accessControlCoverage: 0.9, // 90%
    authenticationCoverage: 0.95, // 95%
    dataValidationCoverage: 0.9, // 90%
    securityPatternCompliance: 0.85, // 85%
    vulnerabilityScore: 3, // Maximum acceptable score
  };

  /**
   * Validates security aspects of a pattern
   */
  async validateSecurity(
    steps: Step[],
    interactions: UserInteraction[],
    customThresholds?: Partial<SecurityThresholds>
  ): Promise<SecurityResult> {
    const metrics = await this.calculateSecurityMetrics(steps, interactions);
    const thresholds = {
      ...this.defaultThresholds,
      ...customThresholds,
    };

    const violations = this.checkSecurityViolations(metrics, thresholds, steps, interactions);
    const recommendations = this.generateSecurityRecommendations(metrics, violations);

    return {
      metrics,
      thresholds,
      violations,
      recommendations,
    };
  }

  /**
   * Calculates security metrics for steps and interactions
   */
  private async calculateSecurityMetrics(
    steps: Step[],
    interactions: UserInteraction[]
  ): Promise<SecurityMetrics> {
    // Calculate access control coverage
    const accessControlCoverage = this.calculateAccessControlCoverage(steps);

    // Calculate authentication coverage
    const authenticationCoverage = this.calculateAuthenticationCoverage(steps);

    // Calculate data validation coverage
    const dataValidationCoverage = this.calculateDataValidationCoverage(steps, interactions);

    // Calculate security pattern compliance
    const securityPatternCompliance = this.calculateSecurityPatternCompliance(steps);

    // Calculate vulnerability score
    const vulnerabilityScore = this.calculateVulnerabilityScore(steps, interactions);

    return {
      accessControlCoverage,
      authenticationCoverage,
      dataValidationCoverage,
      securityPatternCompliance,
      vulnerabilityScore,
    };
  }

  /**
   * Calculates access control coverage
   */
  private calculateAccessControlCoverage(steps: Step[]): number {
    const totalSteps = steps.length;
    if (totalSteps === 0) return 0;

    const stepsWithAccessControl = steps.filter(step =>
      step.accessPatterns?.includes('authorized') &&
      step.securityLevel &&
      step.securityLevel !== 'low'
    ).length;

    return stepsWithAccessControl / totalSteps;
  }

  /**
   * Calculates authentication coverage
   */
  private calculateAuthenticationCoverage(steps: Step[]): number {
    const totalSteps = steps.length;
    if (totalSteps === 0) return 0;

    const stepsWithAuth = steps.filter(step =>
      step.accessPatterns?.includes('authenticated')
    ).length;

    return stepsWithAuth / totalSteps;
  }

  /**
   * Calculates data validation coverage
   */
  private calculateDataValidationCoverage(
    steps: Step[],
    interactions: UserInteraction[]
  ): number {
    const totalInteractions = interactions.length;
    if (totalInteractions === 0) return 0;

    const validatedInteractions = interactions.filter(interaction => {
      const step = steps.find(s => s.id === interaction.stepId);
      return step?.validationRules && step.validationRules.length > 0;
    }).length;

    return validatedInteractions / totalInteractions;
  }

  /**
   * Calculates security pattern compliance
   */
  private calculateSecurityPatternCompliance(steps: Step[]): number {
    const requiredPatterns = [
      'authenticated',
      'authorized',
      'validated',
      'sanitized',
      'encrypted',
    ];

    const totalPatterns = steps.length * requiredPatterns.length;
    if (totalPatterns === 0) return 0;

    let matchedPatterns = 0;
    steps.forEach(step => {
      requiredPatterns.forEach(pattern => {
        if (step.accessPatterns?.includes(pattern)) {
          matchedPatterns++;
        }
      });
    });

    return matchedPatterns / totalPatterns;
  }

  /**
   * Calculates vulnerability score
   */
  private calculateVulnerabilityScore(
    steps: Step[],
    interactions: UserInteraction[]
  ): number {
    let score = 0;

    // Check for missing security patterns
    steps.forEach(step => {
      if (!step.accessPatterns || step.accessPatterns.length === 0) {
        score += 1;
      }
      if (!step.securityLevel || step.securityLevel === 'low') {
        score += 0.5;
      }
    });

    // Check for suspicious interaction patterns
    const timeGroups = new Map<number, UserInteraction[]>();
    interactions.forEach(interaction => {
      const group = timeGroups.get(interaction.timestamp) || [];
      group.push(interaction);
      timeGroups.set(interaction.timestamp, group);
    });

    timeGroups.forEach(group => {
      if (group.length > 5) { // Suspicious concurrent access
        score += 0.5;
      }
      if (new Set(group.map(i => i.stepId)).size !== group.length) {
        score += 1; // Duplicate interactions
      }
    });

    return score;
  }

  /**
   * Checks for security violations
   */
  private checkSecurityViolations(
    metrics: SecurityMetrics,
    thresholds: SecurityThresholds,
    steps: Step[],
    interactions: UserInteraction[]
  ): SecurityViolation[] {
    const violations: SecurityViolation[] = [];

    // Check access control coverage
    if (metrics.accessControlCoverage < thresholds.accessControlCoverage) {
      const stepsWithoutAccess = steps.filter(step =>
        !step.accessPatterns?.includes('authorized') ||
        !step.securityLevel ||
        step.securityLevel === 'low'
      );

      violations.push({
        type: 'insufficient_access_control',
        severity: 'high',
        description: 'Insufficient access control coverage',
        details: {
          current: metrics.accessControlCoverage,
          required: thresholds.accessControlCoverage,
          affectedSteps: stepsWithoutAccess.map(s => s.id),
        },
      });
    }

    // Check authentication coverage
    if (metrics.authenticationCoverage < thresholds.authenticationCoverage) {
      const stepsWithoutAuth = steps.filter(step =>
        !step.accessPatterns?.includes('authenticated')
      );

      violations.push({
        type: 'insufficient_authentication',
        severity: 'critical',
        description: 'Insufficient authentication coverage',
        details: {
          current: metrics.authenticationCoverage,
          required: thresholds.authenticationCoverage,
          affectedSteps: stepsWithoutAuth.map(s => s.id),
        },
      });
    }

    // Check data validation coverage
    if (metrics.dataValidationCoverage < thresholds.dataValidationCoverage) {
      const stepsWithoutValidation = steps.filter(step =>
        !step.validationRules || step.validationRules.length === 0
      );

      violations.push({
        type: 'insufficient_validation',
        severity: 'high',
        description: 'Insufficient data validation coverage',
        details: {
          current: metrics.dataValidationCoverage,
          required: thresholds.dataValidationCoverage,
          affectedSteps: stepsWithoutValidation.map(s => s.id),
        },
      });
    }

    // Check security pattern compliance
    if (metrics.securityPatternCompliance < thresholds.securityPatternCompliance) {
      violations.push({
        type: 'security_pattern_violation',
        severity: 'medium',
        description: 'Security pattern compliance below threshold',
        details: {
          current: metrics.securityPatternCompliance,
          required: thresholds.securityPatternCompliance,
        },
      });
    }

    // Check vulnerability score
    if (metrics.vulnerabilityScore > thresholds.vulnerabilityScore) {
      violations.push({
        type: 'high_vulnerability_score',
        severity: 'critical',
        description: 'Vulnerability score exceeds threshold',
        details: {
          current: metrics.vulnerabilityScore,
          maximum: thresholds.vulnerabilityScore,
        },
      });
    }

    return violations;
  }

  /**
   * Generates security recommendations
   */
  private generateSecurityRecommendations(
    metrics: SecurityMetrics,
    violations: SecurityViolation[]
  ): SecurityRecommendation[] {
    const recommendations: SecurityRecommendation[] = [];

    // Access control recommendations
    if (metrics.accessControlCoverage < 1) {
      recommendations.push({
        type: 'access_control',
        description: 'Implement role-based access control for all steps',
        priority: 'high',
        remediation: 'Add authorization checks and security levels to steps without access control',
        estimatedEffort: 3,
      });
    }

    // Authentication recommendations
    if (metrics.authenticationCoverage < 1) {
      recommendations.push({
        type: 'authentication',
        description: 'Ensure all steps require authentication',
        priority: 'critical',
        remediation: 'Add authentication requirements to steps missing authentication',
        estimatedEffort: 2,
      });
    }

    // Data validation recommendations
    if (metrics.dataValidationCoverage < 1) {
      recommendations.push({
        type: 'data_validation',
        description: 'Implement comprehensive data validation',
        priority: 'high',
        remediation: 'Add validation rules to steps missing data validation',
        estimatedEffort: 4,
      });
    }

    // Pattern compliance recommendations
    if (metrics.securityPatternCompliance < 0.9) {
      recommendations.push({
        type: 'pattern_compliance',
        description: 'Improve security pattern compliance',
        priority: 'medium',
        remediation: 'Review and implement missing security patterns across steps',
        estimatedEffort: 5,
      });
    }

    // Critical violations recommendations
    const criticalViolations = violations.filter(v => v.severity === 'critical');
    if (criticalViolations.length > 0) {
      recommendations.push({
        type: 'critical_remediation',
        description: 'Address critical security violations',
        priority: 'critical',
        remediation: 'Immediately fix critical security issues identified in violations',
        estimatedEffort: 1,
      });
    }

    return recommendations;
  }
} 