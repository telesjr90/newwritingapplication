export interface ASVSRequirement {
  id: string;
  category: string;
  level: 1 | 2 | 3;
  description: string;
  verification: string[];
  automated: boolean;
  tools?: string[];
  dependencies?: string[];
}

export interface ASVSCategory {
  id: string;
  name: string;
  description: string;
  requirements: ASVSRequirement[];
}

export interface ASVSConfig {
  version: string;
  categories: ASVSCategory[];
  levels: {
    [key: number]: {
      name: string;
      description: string;
    };
  };
  tools: {
    [key: string]: {
      name: string;
      command?: string;
      api?: string;
      config?: Record<string, any>;
    };
  };
}

export const asvsConfig: ASVSConfig = {
  version: '4.0.3',
  levels: {
    1: {
      name: 'Level 1 - First Line of Defense',
      description: 'Essential security controls that must be present in all applications',
    },
    2: {
      name: 'Level 2 - Standard Security',
      description: 'Security controls for applications handling sensitive data',
    },
    3: {
      name: 'Level 3 - Advanced Security',
      description: 'Security controls for high-risk applications requiring maximum security',
    },
  },
  tools: {
    zap: {
      name: 'OWASP ZAP',
      command: 'zap-cli --quick-scan',
      config: {
        alertThreshold: 'Medium',
      },
    },
    sonarqube: {
      name: 'SonarQube',
      api: '/api/security_reports',
      config: {
        qualityGate: 'ASVS',
      },
    },
    dependency_check: {
      name: 'OWASP Dependency Check',
      command: 'dependency-check --scan',
      config: {
        cveThreshold: 'CRITICAL',
      },
    },
  },
  categories: [
    {
      id: 'V1',
      name: 'Architecture and Design',
      description: 'Security architecture requirements',
      requirements: [
        {
          id: 'V1.1.1',
          category: 'Architecture',
          level: 1,
          description: 'Verify the use of a secure software development lifecycle',
          verification: [
            'Check if secure SDLC documentation exists',
            'Verify implementation of security gates',
            'Review deployment procedures',
          ],
          automated: true,
          tools: ['sonarqube'],
        },
        {
          id: 'V1.2.1',
          category: 'Architecture',
          level: 1,
          description: 'Verify security controls are enforced server-side',
          verification: [
            'Review authentication mechanisms',
            'Check authorization implementations',
            'Validate server-side validation',
          ],
          automated: true,
          tools: ['zap'],
        },
      ],
    },
    {
      id: 'V2',
      name: 'Authentication',
      description: 'Authentication security requirements',
      requirements: [
        {
          id: 'V2.1.1',
          category: 'Authentication',
          level: 1,
          description: 'Verify password length requirements',
          verification: [
            'Check password policy configuration',
            'Test password validation logic',
            'Verify minimum length enforcement',
          ],
          automated: true,
          tools: ['zap', 'sonarqube'],
        },
        {
          id: 'V2.2.1',
          category: 'Authentication',
          level: 2,
          description: 'Verify 2FA/MFA implementation',
          verification: [
            'Check 2FA configuration',
            'Test MFA enrollment process',
            'Verify backup codes handling',
          ],
          automated: true,
          tools: ['zap'],
        },
      ],
    },
    {
      id: 'V3',
      name: 'Session Management',
      description: 'Session security requirements',
      requirements: [
        {
          id: 'V3.1.1',
          category: 'Session',
          level: 1,
          description: 'Verify session tokens are secure',
          verification: [
            'Check session token generation',
            'Verify token entropy',
            'Test token invalidation',
          ],
          automated: true,
          tools: ['zap'],
        },
        {
          id: 'V3.2.1',
          category: 'Session',
          level: 2,
          description: 'Verify session timeout implementation',
          verification: [
            'Test idle session timeout',
            'Verify absolute session timeout',
            'Check concurrent session handling',
          ],
          automated: true,
          tools: ['zap'],
        },
      ],
    },
    {
      id: 'V4',
      name: 'Access Control',
      description: 'Authorization security requirements',
      requirements: [
        {
          id: 'V4.1.1',
          category: 'Authorization',
          level: 1,
          description: 'Verify enforcement of least privilege',
          verification: [
            'Review role definitions',
            'Check permission assignments',
            'Test access restrictions',
          ],
          automated: true,
          tools: ['sonarqube', 'zap'],
        },
        {
          id: 'V4.2.1',
          category: 'Authorization',
          level: 2,
          description: 'Verify CORS configuration security',
          verification: [
            'Check CORS headers',
            'Test cross-origin requests',
            'Verify allowed origins',
          ],
          automated: true,
          tools: ['zap'],
        },
      ],
    },
    {
      id: 'V5',
      name: 'Input Validation',
      description: 'Input handling security requirements',
      requirements: [
        {
          id: 'V5.1.1',
          category: 'Validation',
          level: 1,
          description: 'Verify input validation patterns',
          verification: [
            'Check validation rules',
            'Test input sanitization',
            'Verify encoding handling',
          ],
          automated: true,
          tools: ['sonarqube'],
        },
        {
          id: 'V5.2.1',
          category: 'Validation',
          level: 2,
          description: 'Verify protection against injection',
          verification: [
            'Test SQL injection protection',
            'Check XSS prevention',
            'Verify CSRF handling',
          ],
          automated: true,
          tools: ['zap', 'sonarqube'],
        },
      ],
    },
    {
      id: 'V6',
      name: 'Cryptography',
      description: 'Cryptographic security requirements',
      requirements: [
        {
          id: 'V6.1.1',
          category: 'Cryptography',
          level: 1,
          description: 'Verify strong cryptographic algorithms',
          verification: [
            'Check crypto implementations',
            'Verify key lengths',
            'Test random number generation',
          ],
          automated: true,
          tools: ['dependency_check', 'sonarqube'],
        },
        {
          id: 'V6.2.1',
          category: 'Cryptography',
          level: 2,
          description: 'Verify secure key management',
          verification: ['Check key storage', 'Test key rotation', 'Verify key access controls'],
          automated: true,
          tools: ['sonarqube'],
        },
      ],
    },
    {
      id: 'V7',
      name: 'Error Handling',
      description: 'Error handling and logging requirements',
      requirements: [
        {
          id: 'V7.1.1',
          category: 'Error Handling',
          level: 1,
          description: 'Verify secure error handling',
          verification: [
            'Check error messages',
            'Test error logging',
            'Verify sensitive data handling',
          ],
          automated: true,
          tools: ['sonarqube'],
        },
        {
          id: 'V7.2.1',
          category: 'Logging',
          level: 2,
          description: 'Verify security event logging',
          verification: ['Check audit logging', 'Test log protection', 'Verify log retention'],
          automated: true,
          tools: ['sonarqube'],
        },
      ],
    },
  ],
};
