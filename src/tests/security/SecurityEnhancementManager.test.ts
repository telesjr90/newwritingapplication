import { SecurityEnhancementManager, SecurityConfig, SecurityAudit, SecurityControl } from '../../security/SecurityEnhancementManager';

describe('SecurityEnhancementManager', () => {
  let manager: SecurityEnhancementManager;

  beforeEach(() => {
    manager = new SecurityEnhancementManager();
  });

  describe('Security Configuration', () => {
    const testConfig: Omit<SecurityConfig, 'id' | 'created'> = {
      name: 'test-security-config',
      environment: 'production',
      status: 'active',
      version: '1.0.0',
      controls: {
        authentication: {
          type: 'oauth2',
          provider: 'internal',
          settings: {
            token_expiry: 3600,
            refresh_token_expiry: 86400,
            max_attempts: 3,
            lockout_duration: 900
          }
        },
        authorization: {
          type: 'rbac',
          settings: {
            default_role: 'user',
            role_hierarchy: true,
            permission_model: 'deny_by_default'
          }
        },
        encryption: {
          data_at_rest: {
            algorithm: 'AES-256-GCM',
            key_rotation: 90
          },
          data_in_transit: {
            protocol: 'TLS',
            min_version: '1.2',
            preferred_ciphers: ['ECDHE-RSA-AES256-GCM-SHA384']
          }
        },
        network: {
          firewall: {
            default_policy: 'deny',
            allowed_ips: [],
            allowed_ports: [443, 80]
          },
          ddos_protection: {
            enabled: true,
            rate_limit: 1000,
            burst: 50
          }
        }
      },
      compliance: {
        frameworks: ['ISO27001', 'SOC2'],
        last_audit: null,
        status: 'pending'
      }
    };

    it('should create security configurations', () => {
      let configCreated = false;
      manager.on('securityConfigCreated', () => {
        configCreated = true;
      });

      const config = manager.createSecurityConfig(testConfig);

      expect(config.id).toBeDefined();
      expect(config.created).toBeDefined();
      expect(config.status).toBe('active');
      expect(configCreated).toBe(true);
    });

    it('should update security controls', () => {
      const config = manager.createSecurityConfig(testConfig);
      
      let controlsUpdated = false;
      manager.on('securityControlsUpdated', () => {
        controlsUpdated = true;
      });

      const updates = {
        controls: {
          ...config.controls,
          authentication: {
            ...config.controls.authentication,
            settings: {
              ...config.controls.authentication.settings,
              token_expiry: 1800,
              max_attempts: 5
            }
          },
          network: {
            ...config.controls.network,
            firewall: {
              ...config.controls.network.firewall,
              allowed_ports: [443, 80, 8080]
            }
          }
        }
      };

      const updatedConfig = manager.updateSecurityControls(config.id, updates);

      expect(updatedConfig.controls.authentication.settings.token_expiry).toBe(1800);
      expect(updatedConfig.controls.authentication.settings.max_attempts).toBe(5);
      expect(updatedConfig.controls.network.firewall.allowed_ports).toContain(8080);
      expect(controlsUpdated).toBe(true);
    });
  });

  describe('Security Auditing', () => {
    let config: SecurityConfig;

    beforeEach(() => {
      config = manager.createSecurityConfig({
        name: 'test-security-config',
        environment: 'production',
        status: 'active',
        version: '1.0.0',
        controls: {
          authentication: {
            type: 'oauth2',
            provider: 'internal',
            settings: {
              token_expiry: 3600,
              refresh_token_expiry: 86400,
              max_attempts: 3,
              lockout_duration: 900
            }
          },
          authorization: {
            type: 'rbac',
            settings: {
              default_role: 'user',
              role_hierarchy: true,
              permission_model: 'deny_by_default'
            }
          },
          encryption: {
            data_at_rest: {
              algorithm: 'AES-256-GCM',
              key_rotation: 90
            },
            data_in_transit: {
              protocol: 'TLS',
              min_version: '1.2',
              preferred_ciphers: ['ECDHE-RSA-AES256-GCM-SHA384']
            }
          },
          network: {
            firewall: {
              default_policy: 'deny',
              allowed_ips: [],
              allowed_ports: [443, 80]
            },
            ddos_protection: {
              enabled: true,
              rate_limit: 1000,
              burst: 50
            }
          }
        },
        compliance: {
          frameworks: ['ISO27001', 'SOC2'],
          last_audit: null,
          status: 'pending'
        }
      });
    });

    it('should conduct security audits', () => {
      let auditCompleted = false;
      manager.on('securityAuditCompleted', () => {
        auditCompleted = true;
      });

      const audit = manager.conductSecurityAudit(config.id, {
        type: 'comprehensive',
        scope: ['authentication', 'authorization', 'encryption', 'network'],
        automated: true
      });

      expect(audit.id).toBeDefined();
      expect(audit.findings).toBeDefined();
      expect(audit.risk_score).toBeDefined();
      expect(audit.recommendations).toBeDefined();
      expect(auditCompleted).toBe(true);
    });

    it('should track security metrics', () => {
      const metrics = manager.trackSecurityMetrics(config.id, {
        period: 'daily',
        metrics: ['auth_failures', 'brute_force_attempts', 'data_breaches']
      });

      expect(metrics.period).toBe('daily');
      expect(metrics.data).toBeDefined();
      expect(metrics.trends).toBeDefined();
    });

    it('should generate compliance reports', () => {
      const report = manager.generateComplianceReport(config.id, {
        framework: 'ISO27001',
        period: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString()
        }
      });

      expect(report.framework).toBe('ISO27001');
      expect(report.controls_assessment).toBeDefined();
      expect(report.compliance_score).toBeDefined();
      expect(report.gaps).toBeDefined();
    });
  });

  describe('Threat Management', () => {
    let config: SecurityConfig;

    beforeEach(() => {
      config = manager.createSecurityConfig({
        name: 'test-security-config',
        environment: 'production',
        status: 'active',
        version: '1.0.0',
        controls: {
          authentication: {
            type: 'oauth2',
            provider: 'internal',
            settings: {
              token_expiry: 3600,
              refresh_token_expiry: 86400,
              max_attempts: 3,
              lockout_duration: 900
            }
          },
          authorization: {
            type: 'rbac',
            settings: {
              default_role: 'user',
              role_hierarchy: true,
              permission_model: 'deny_by_default'
            }
          },
          encryption: {
            data_at_rest: {
              algorithm: 'AES-256-GCM',
              key_rotation: 90
            },
            data_in_transit: {
              protocol: 'TLS',
              min_version: '1.2',
              preferred_ciphers: ['ECDHE-RSA-AES256-GCM-SHA384']
            }
          },
          network: {
            firewall: {
              default_policy: 'deny',
              allowed_ips: [],
              allowed_ports: [443, 80]
            },
            ddos_protection: {
              enabled: true,
              rate_limit: 1000,
              burst: 50
            }
          }
        },
        compliance: {
          frameworks: ['ISO27001', 'SOC2'],
          last_audit: null,
          status: 'pending'
        }
      });
    });

    it('should analyze security threats', () => {
      const analysis = manager.analyzeSecurityThreats(config.id);

      expect(analysis.threats).toBeDefined();
      expect(analysis.risk_levels).toBeDefined();
      expect(analysis.mitigations).toBeDefined();
      expect(analysis.priorities).toBeDefined();
    });

    it('should handle security incidents', () => {
      let incidentCreated = false;
      manager.on('securityIncidentCreated', () => {
        incidentCreated = true;
      });

      const incident = manager.createSecurityIncident(config.id, {
        type: 'brute_force_attack',
        severity: 'high',
        source_ip: '192.168.1.100',
        timestamp: new Date().toISOString(),
        details: {
          target: 'authentication_service',
          attempts: 100,
          duration: 300
        }
      });

      expect(incident.id).toBeDefined();
      expect(incident.status).toBe('open');
      expect(incident.response_plan).toBeDefined();
      expect(incidentCreated).toBe(true);
    });

    it('should update incident status', () => {
      const incident = manager.createSecurityIncident(config.id, {
        type: 'unauthorized_access',
        severity: 'medium',
        source_ip: '192.168.1.101',
        timestamp: new Date().toISOString(),
        details: {
          target: 'user_service',
          resource: '/api/admin',
          user_id: 'unauthorized_user'
        }
      });

      let statusUpdated = false;
      manager.on('incidentStatusUpdated', () => {
        statusUpdated = true;
      });

      const updatedIncident = manager.updateIncidentStatus(config.id, incident.id, {
        status: 'resolved',
        resolution: 'Blocked IP and reinforced access controls',
        resolved_at: new Date().toISOString()
      });

      expect(updatedIncident.status).toBe('resolved');
      expect(updatedIncident.resolution).toBeDefined();
      expect(statusUpdated).toBe(true);
    });
  });

  describe('Vulnerability Management', () => {
    let config: SecurityConfig;

    beforeEach(() => {
      config = manager.createSecurityConfig({
        name: 'test-security-config',
        environment: 'production',
        status: 'active',
        version: '1.0.0',
        controls: {
          authentication: {
            type: 'oauth2',
            provider: 'internal',
            settings: {
              token_expiry: 3600,
              refresh_token_expiry: 86400,
              max_attempts: 3,
              lockout_duration: 900
            }
          },
          authorization: {
            type: 'rbac',
            settings: {
              default_role: 'user',
              role_hierarchy: true,
              permission_model: 'deny_by_default'
            }
          },
          encryption: {
            data_at_rest: {
              algorithm: 'AES-256-GCM',
              key_rotation: 90
            },
            data_in_transit: {
              protocol: 'TLS',
              min_version: '1.2',
              preferred_ciphers: ['ECDHE-RSA-AES256-GCM-SHA384']
            }
          },
          network: {
            firewall: {
              default_policy: 'deny',
              allowed_ips: [],
              allowed_ports: [443, 80]
            },
            ddos_protection: {
              enabled: true,
              rate_limit: 1000,
              burst: 50
            }
          }
        },
        compliance: {
          frameworks: ['ISO27001', 'SOC2'],
          last_audit: null,
          status: 'pending'
        }
      });
    });

    it('should scan for vulnerabilities', () => {
      let scanCompleted = false;
      manager.on('vulnerabilityScanCompleted', () => {
        scanCompleted = true;
      });

      const scan = manager.scanVulnerabilities(config.id, {
        type: 'full',
        targets: ['network', 'application', 'dependencies'],
        options: {
          depth: 'deep',
          include_dependencies: true
        }
      });

      expect(scan.id).toBeDefined();
      expect(scan.vulnerabilities).toBeDefined();
      expect(scan.risk_assessment).toBeDefined();
      expect(scanCompleted).toBe(true);
    });

    it('should track vulnerability remediation', () => {
      const scan = manager.scanVulnerabilities(config.id, {
        type: 'quick',
        targets: ['application'],
        options: {
          depth: 'shallow',
          include_dependencies: false
        }
      });

      let remediationUpdated = false;
      manager.on('vulnerabilityRemediationUpdated', () => {
        remediationUpdated = true;
      });

      const remediation = manager.trackVulnerabilityRemediation(
        config.id,
        scan.vulnerabilities[0].id,
        {
          status: 'in_progress',
          assigned_to: 'security_team',
          priority: 'high',
          estimated_completion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        }
      );

      expect(remediation.status).toBe('in_progress');
      expect(remediation.progress).toBeDefined();
      expect(remediation.timeline).toBeDefined();
      expect(remediationUpdated).toBe(true);
    });

    it('should generate vulnerability reports', () => {
      manager.scanVulnerabilities(config.id, {
        type: 'full',
        targets: ['network', 'application', 'dependencies'],
        options: {
          depth: 'deep',
          include_dependencies: true
        }
      });

      const report = manager.generateVulnerabilityReport(config.id, {
        period: {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString()
        },
        format: 'detailed',
        include_remediation: true
      });

      expect(report.summary).toBeDefined();
      expect(report.trends).toBeDefined();
      expect(report.recommendations).toBeDefined();
      expect(report.remediation_status).toBeDefined();
    });
  });
}); 