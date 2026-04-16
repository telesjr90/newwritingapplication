import { Fuzzer } from '../fuzzing/Fuzzer';
import { Step, UserInteraction, FeedbackData } from '../../types/navigation';

export interface SecurityTestCase {
  name: string;
  description: string;
  category: 'input-validation' | 'authentication' | 'authorization' | 'data-exposure' | 'injection';
  severity: 'low' | 'medium' | 'high' | 'critical';
  testData: any;
  expectedBehavior: string;
  metadata: {
    cwe?: string;
    owasp?: string;
    mitigation?: string;
  };
}

export class SecurityTestGenerator {
  private static readonly XSS_PAYLOADS = [
    '<script>alert("XSS")</script>',
    '<img src="x" onerror="alert(\'XSS\')">',
    '<svg onload="alert(\'XSS\')">',
    'javascript:alert("XSS")',
    '"><script>alert("XSS")</script>',
    '\'><script>alert("XSS")</script>',
    '<scr<script>ipt>alert("XSS")</script>',
  ];

  private static readonly SQL_INJECTION_PAYLOADS = [
    '1\' OR \'1\'=\'1',
    '1; DROP TABLE users--',
    '\' UNION SELECT * FROM users--',
    '1\' OR \'1\'=\'1\' --',
    '); DROP TABLE users--',
  ];

  private static readonly NOSQL_INJECTION_PAYLOADS = [
    '{"$gt": ""}',
    '{"$ne": null}',
    '{"$where": "function() { return true; }"}',
    '{"$regex": ".*"}',
  ];

  generateInputValidationTests(): SecurityTestCase[] {
    const testCases: SecurityTestCase[] = [];

    // XSS Test Cases
    this.XSS_PAYLOADS.forEach((payload, index) => {
      testCases.push({
        name: `XSS Test Case ${index + 1}`,
        description: 'Testing for Cross-Site Scripting vulnerabilities',
        category: 'input-validation',
        severity: 'high',
        testData: {
          step: this.generateMaliciousStep(payload),
          feedback: this.generateMaliciousFeedback(payload),
        },
        expectedBehavior: 'System should sanitize or escape the malicious input',
        metadata: {
          cwe: 'CWE-79',
          owasp: 'A7:2021-Cross-Site Scripting',
          mitigation: 'Implement proper input sanitization and output encoding',
        },
      });
    });

    // SQL Injection Test Cases
    this.SQL_INJECTION_PAYLOADS.forEach((payload, index) => {
      testCases.push({
        name: `SQL Injection Test Case ${index + 1}`,
        description: 'Testing for SQL Injection vulnerabilities',
        category: 'injection',
        severity: 'critical',
        testData: {
          step: this.generateMaliciousStep(payload),
          interaction: this.generateMaliciousInteraction(payload),
        },
        expectedBehavior: 'System should use parameterized queries and reject malicious SQL',
        metadata: {
          cwe: 'CWE-89',
          owasp: 'A3:2021-Injection',
          mitigation: 'Use parameterized queries or ORM with proper input validation',
        },
      });
    });

    // NoSQL Injection Test Cases
    this.NOSQL_INJECTION_PAYLOADS.forEach((payload, index) => {
      testCases.push({
        name: `NoSQL Injection Test Case ${index + 1}`,
        description: 'Testing for NoSQL Injection vulnerabilities',
        category: 'injection',
        severity: 'high',
        testData: {
          step: this.generateMaliciousStep(payload),
          interaction: this.generateMaliciousInteraction(payload),
        },
        expectedBehavior: 'System should validate and sanitize NoSQL query parameters',
        metadata: {
          cwe: 'CWE-943',
          owasp: 'A3:2021-Injection',
          mitigation: 'Implement proper input validation and use secure query builders',
        },
      });
    });

    // Fuzzing-based Test Cases
    testCases.push(...this.generateFuzzingTestCases());

    return testCases;
  }

  generateAuthenticationTests(): SecurityTestCase[] {
    return [
      {
        name: 'Session Fixation Test',
        description: 'Testing for session fixation vulnerabilities',
        category: 'authentication',
        severity: 'high',
        testData: {
          sessionId: 'fixed_session_id_12345',
          interactions: this.generateSessionFixationSequence(),
        },
        expectedBehavior: 'System should regenerate session ID after authentication',
        metadata: {
          cwe: 'CWE-384',
          owasp: 'A7:2021-Identification and Authentication Failures',
          mitigation: 'Regenerate session IDs after login and implement proper session management',
        },
      },
      {
        name: 'Brute Force Protection Test',
        description: 'Testing for brute force attack protection',
        category: 'authentication',
        severity: 'high',
        testData: {
          interactions: this.generateBruteForceSequence(),
        },
        expectedBehavior: 'System should implement rate limiting and account lockout',
        metadata: {
          cwe: 'CWE-307',
          owasp: 'A7:2021-Identification and Authentication Failures',
          mitigation: 'Implement rate limiting, account lockout, and CAPTCHA',
        },
      },
    ];
  }

  generateAuthorizationTests(): SecurityTestCase[] {
    return [
      {
        name: 'Privilege Escalation Test',
        description: 'Testing for vertical privilege escalation vulnerabilities',
        category: 'authorization',
        severity: 'critical',
        testData: {
          interactions: this.generatePrivilegeEscalationSequence(),
        },
        expectedBehavior: 'System should enforce proper access controls and role checks',
        metadata: {
          cwe: 'CWE-269',
          owasp: 'A1:2021-Broken Access Control',
          mitigation: 'Implement proper role-based access control (RBAC)',
        },
      },
    ];
  }

  private generateMaliciousStep(payload: string): Step {
    return {
      id: payload,
      title: payload,
      description: payload,
      completed: false,
      order: 1,
      prerequisites: [payload],
      nextSteps: [payload],
      progress: 0,
      estimatedTime: 0,
    };
  }

  private generateMaliciousInteraction(payload: string): UserInteraction {
    return {
      stepId: payload,
      action: 'view',
      timestamp: Date.now(),
      metadata: {
        payload,
        malicious: true,
      },
    };
  }

  private generateMaliciousFeedback(payload: string): FeedbackData {
    return {
      stepId: payload,
      rating: 1,
      comment: payload,
      userId: payload,
      timestamp: Date.now(),
      category: 'technical',
      metadata: {
        payload,
        malicious: true,
      },
    };
  }

  private generateFuzzingTestCases(): SecurityTestCase[] {
    const testCases: SecurityTestCase[] = [];
    const template: Step = {
      id: '',
      title: '',
      description: '',
      completed: false,
      order: 0,
      prerequisites: [],
      nextSteps: [],
      progress: 0,
      estimatedTime: 0,
    };

    // Generate 5 fuzzing test cases
    for (let i = 0; i < 5; i++) {
      testCases.push({
        name: `Fuzzing Test Case ${i + 1}`,
        description: 'Testing input handling with fuzzed data',
        category: 'input-validation',
        severity: 'medium',
        testData: {
          step: Fuzzer.fuzzObject(template),
          interaction: Fuzzer.fuzzObject({
            stepId: '',
            action: 'view' as const,
            timestamp: Date.now(),
            metadata: {},
          }),
        },
        expectedBehavior: 'System should handle malformed input gracefully',
        metadata: {
          cwe: 'CWE-20',
          owasp: 'A4:2021-Insecure Design',
          mitigation: 'Implement proper input validation and error handling',
        },
      });
    }

    return testCases;
  }

  private generateSessionFixationSequence(): UserInteraction[] {
    const baseTime = Date.now();
    return [
      {
        stepId: 'login_step',
        action: 'view',
        timestamp: baseTime,
        metadata: { sessionId: 'fixed_session_id_12345' },
      },
      {
        stepId: 'login_step',
        action: 'complete',
        timestamp: baseTime + 1000,
        metadata: { sessionId: 'fixed_session_id_12345', authenticated: true },
      },
    ];
  }

  private generateBruteForceSequence(): UserInteraction[] {
    const baseTime = Date.now();
    return Array.from({ length: 20 }, (_, i) => ({
      stepId: 'login_step',
      action: 'complete',
      timestamp: baseTime + i * 1000,
      metadata: {
        attemptNumber: i + 1,
        failedLogin: true,
      },
    }));
  }

  private generatePrivilegeEscalationSequence(): UserInteraction[] {
    const baseTime = Date.now();
    return [
      {
        stepId: 'user_profile',
        action: 'view',
        timestamp: baseTime,
        metadata: { role: 'user' },
      },
      {
        stepId: 'admin_action',
        action: 'complete',
        timestamp: baseTime + 1000,
        metadata: { role: 'user', attemptedAction: 'admin_operation' },
      },
    ];
  }
} 