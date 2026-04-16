import { MonitoringEvolutionManager, MonitoringConfig, AlertConfig, DashboardConfig } from '../../monitoring/MonitoringEvolutionManager';

describe('MonitoringEvolutionManager', () => {
  let manager: MonitoringEvolutionManager;

  beforeEach(() => {
    manager = new MonitoringEvolutionManager();
  });

  describe('Monitoring Configuration', () => {
    const testConfig: Omit<MonitoringConfig, 'id' | 'created'> = {
      name: 'test-monitoring-config',
      environment: 'production',
      status: 'active',
      version: '1.0.0',
      metrics: {
        system: {
          cpu: {
            enabled: true,
            interval: 60,
            thresholds: {
              warning: 70,
              critical: 90
            }
          },
          memory: {
            enabled: true,
            interval: 60,
            thresholds: {
              warning: 80,
              critical: 95
            }
          },
          disk: {
            enabled: true,
            interval: 300,
            thresholds: {
              warning: 75,
              critical: 90
            }
          }
        },
        application: {
          requests: {
            enabled: true,
            interval: 30,
            thresholds: {
              warning: 1000,
              critical: 5000
            }
          },
          latency: {
            enabled: true,
            interval: 30,
            thresholds: {
              warning: 500,
              critical: 2000
            }
          },
          errors: {
            enabled: true,
            interval: 60,
            thresholds: {
              warning: 5,
              critical: 20
            }
          }
        },
        custom: {}
      },
      alerts: {
        providers: ['email', 'slack'],
        default_severity: 'warning',
        escalation_timeout: 1800
      }
    };

    it('should create monitoring configurations', () => {
      let configCreated = false;
      manager.on('monitoringConfigCreated', () => {
        configCreated = true;
      });

      const config = manager.createMonitoringConfig(testConfig);

      expect(config.id).toBeDefined();
      expect(config.created).toBeDefined();
      expect(config.status).toBe('active');
      expect(configCreated).toBe(true);
    });

    it('should update metric thresholds', () => {
      const config = manager.createMonitoringConfig(testConfig);
      
      let thresholdsUpdated = false;
      manager.on('metricThresholdsUpdated', () => {
        thresholdsUpdated = true;
      });

      const updates = {
        metrics: {
          system: {
            cpu: {
              thresholds: {
                warning: 60,
                critical: 85
              }
            },
            memory: {
              thresholds: {
                warning: 70,
                critical: 90
              }
            }
          }
        }
      };

      const updatedConfig = manager.updateMetricThresholds(config.id, updates);

      expect(updatedConfig.metrics.system.cpu.thresholds.warning).toBe(60);
      expect(updatedConfig.metrics.system.memory.thresholds.critical).toBe(90);
      expect(thresholdsUpdated).toBe(true);
    });
  });

  describe('Alert Management', () => {
    let config: MonitoringConfig;

    beforeEach(() => {
      config = manager.createMonitoringConfig({
        name: 'test-monitoring-config',
        environment: 'production',
        status: 'active',
        version: '1.0.0',
        metrics: {
          system: {
            cpu: {
              enabled: true,
              interval: 60,
              thresholds: {
                warning: 70,
                critical: 90
              }
            }
          },
          application: {
            requests: {
              enabled: true,
              interval: 30,
              thresholds: {
                warning: 1000,
                critical: 5000
              }
            }
          },
          custom: {}
        },
        alerts: {
          providers: ['email'],
          default_severity: 'warning',
          escalation_timeout: 1800
        }
      });
    });

    it('should create alert rules', () => {
      let alertRuleCreated = false;
      manager.on('alertRuleCreated', () => {
        alertRuleCreated = true;
      });

      const alertRule = manager.createAlertRule(config.id, {
        name: 'High CPU Usage',
        metric: 'system.cpu.usage',
        condition: 'greater_than',
        threshold: 80,
        duration: 300,
        severity: 'warning',
        notifications: {
          channels: ['email', 'slack'],
          message_template: 'CPU usage is at {{value}}%'
        }
      });

      expect(alertRule.id).toBeDefined();
      expect(alertRule.status).toBe('active');
      expect(alertRuleCreated).toBe(true);
    });

    it('should manage alert notifications', () => {
      const alertRule = manager.createAlertRule(config.id, {
        name: 'High Memory Usage',
        metric: 'system.memory.usage',
        condition: 'greater_than',
        threshold: 85,
        duration: 300,
        severity: 'critical',
        notifications: {
          channels: ['email'],
          message_template: 'Memory usage is at {{value}}%'
        }
      });

      let notificationConfigured = false;
      manager.on('alertNotificationConfigured', () => {
        notificationConfigured = true;
      });

      const notification = manager.configureAlertNotification(config.id, alertRule.id, {
        channel: 'slack',
        settings: {
          webhook_url: 'https://hooks.slack.com/services/xxx',
          channel: '#alerts',
          mention_users: ['@oncall']
        }
      });

      expect(notification.channel).toBe('slack');
      expect(notification.enabled).toBe(true);
      expect(notificationConfigured).toBe(true);
    });
  });

  describe('Dashboard Management', () => {
    let config: MonitoringConfig;

    beforeEach(() => {
      config = manager.createMonitoringConfig({
        name: 'test-monitoring-config',
        environment: 'production',
        status: 'active',
        version: '1.0.0',
        metrics: {
          system: {
            cpu: { enabled: true, interval: 60, thresholds: { warning: 70, critical: 90 } },
            memory: { enabled: true, interval: 60, thresholds: { warning: 80, critical: 95 } }
          },
          application: {
            requests: { enabled: true, interval: 30, thresholds: { warning: 1000, critical: 5000 } },
            latency: { enabled: true, interval: 30, thresholds: { warning: 500, critical: 2000 } }
          },
          custom: {}
        },
        alerts: {
          providers: ['email'],
          default_severity: 'warning',
          escalation_timeout: 1800
        }
      });
    });

    it('should create dashboards', () => {
      let dashboardCreated = false;
      manager.on('dashboardCreated', () => {
        dashboardCreated = true;
      });

      const dashboard = manager.createDashboard(config.id, {
        name: 'System Overview',
        description: 'System-wide metrics overview',
        layout: 'grid',
        panels: [
          {
            title: 'CPU Usage',
            type: 'line_chart',
            metric: 'system.cpu.usage',
            timespan: '1h',
            refresh_interval: 60
          },
          {
            title: 'Memory Usage',
            type: 'area_chart',
            metric: 'system.memory.usage',
            timespan: '1h',
            refresh_interval: 60
          }
        ]
      });

      expect(dashboard.id).toBeDefined();
      expect(dashboard.panels).toHaveLength(2);
      expect(dashboardCreated).toBe(true);
    });

    it('should update dashboard panels', () => {
      const dashboard = manager.createDashboard(config.id, {
        name: 'Application Metrics',
        description: 'Application performance metrics',
        layout: 'grid',
        panels: [
          {
            title: 'Request Rate',
            type: 'line_chart',
            metric: 'application.requests.rate',
            timespan: '1h',
            refresh_interval: 30
          }
        ]
      });

      let panelsUpdated = false;
      manager.on('dashboardPanelsUpdated', () => {
        panelsUpdated = true;
      });

      const updatedDashboard = manager.updateDashboardPanels(config.id, dashboard.id, {
        panels: [
          ...dashboard.panels,
          {
            title: 'Error Rate',
            type: 'line_chart',
            metric: 'application.errors.rate',
            timespan: '1h',
            refresh_interval: 30
          }
        ]
      });

      expect(updatedDashboard.panels).toHaveLength(2);
      expect(panelsUpdated).toBe(true);
    });
  });

  describe('Metric Analysis', () => {
    let config: MonitoringConfig;

    beforeEach(() => {
      config = manager.createMonitoringConfig({
        name: 'test-monitoring-config',
        environment: 'production',
        status: 'active',
        version: '1.0.0',
        metrics: {
          system: {
            cpu: { enabled: true, interval: 60, thresholds: { warning: 70, critical: 90 } },
            memory: { enabled: true, interval: 60, thresholds: { warning: 80, critical: 95 } }
          },
          application: {
            requests: { enabled: true, interval: 30, thresholds: { warning: 1000, critical: 5000 } },
            latency: { enabled: true, interval: 30, thresholds: { warning: 500, critical: 2000 } }
          },
          custom: {}
        },
        alerts: {
          providers: ['email'],
          default_severity: 'warning',
          escalation_timeout: 1800
        }
      });
    });

    it('should analyze metric patterns', () => {
      // Simulate metric data
      manager.recordMetrics(config.id, {
        timestamp: new Date().toISOString(),
        metrics: {
          'system.cpu.usage': 75,
          'system.memory.usage': 82,
          'application.requests.rate': 850,
          'application.latency.avg': 450
        }
      });

      const analysis = manager.analyzeMetricPatterns(config.id, {
        metrics: ['system.cpu.usage', 'application.requests.rate'],
        timespan: '1h',
        interval: '5m'
      });

      expect(analysis.patterns).toBeDefined();
      expect(analysis.anomalies).toBeDefined();
      expect(analysis.trends).toBeDefined();
    });

    it('should generate metric reports', () => {
      // Simulate metric data
      for (let i = 0; i < 12; i++) {
        manager.recordMetrics(config.id, {
          timestamp: new Date(Date.now() - i * 5 * 60 * 1000).toISOString(),
          metrics: {
            'system.cpu.usage': 60 + Math.random() * 20,
            'system.memory.usage': 75 + Math.random() * 15,
            'application.requests.rate': 800 + Math.random() * 200,
            'application.latency.avg': 400 + Math.random() * 100
          }
        });
      }

      const report = manager.generateMetricReport(config.id, {
        timespan: '1h',
        metrics: ['system.cpu.usage', 'application.requests.rate'],
        aggregation: '5m',
        include_trends: true
      });

      expect(report.summary).toBeDefined();
      expect(report.data).toBeDefined();
      expect(report.trends).toBeDefined();
      expect(report.recommendations).toBeDefined();
    });
  });
}); 