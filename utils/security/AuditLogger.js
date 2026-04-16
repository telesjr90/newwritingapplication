"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditLogger = void 0;
class AuditLogger {
    constructor(securityContext, config = {}) {
        this.logBuffer = [];
        this.flushInterval = null;
        this.securityContext = securityContext;
        this.config = {
            enableConsole: true,
            enableFileLogging: true,
            logPath: './logs/audit',
            retentionDays: 90,
            logLevel: 'info',
            includeStackTrace: true,
            ...config
        };
        this.initializeLogger();
    }
    initializeLogger() {
        // Set up flush interval for buffered logs
        this.flushInterval = setInterval(() => {
            this.flushLogs();
        }, 5000); // Flush every 5 seconds
    }
    async log(level, category, action, details, metadata = {}) {
        if (!this.shouldLog(level))
            return;
        const entry = {
            id: this.generateLogId(),
            timestamp: Date.now(),
            level,
            category,
            action,
            details,
            metadata: {
                ...metadata,
                stackTrace: this.config.includeStackTrace ? new Error().stack : undefined
            }
        };
        // Add to buffer
        this.logBuffer.push(entry);
        // Immediate console logging if enabled
        if (this.config.enableConsole) {
            this.logToConsole(entry);
        }
        // Flush immediately if error
        if (level === 'error') {
            await this.flushLogs();
        }
    }
    async flushLogs() {
        if (this.logBuffer.length === 0)
            return;
        const logsToFlush = [...this.logBuffer];
        this.logBuffer = [];
        if (this.config.enableFileLogging) {
            await this.writeLogsToFile(logsToFlush);
        }
    }
    async writeLogsToFile(logs) {
        // Implementation for writing logs to file system
        // This would typically use Node.js fs module
        console.log('Writing logs to file:', logs.length, 'entries');
    }
    logToConsole(entry) {
        const timestamp = new Date(entry.timestamp).toISOString();
        const message = `[${timestamp}] ${entry.level.toUpperCase()} [${entry.category}] ${entry.action}`;
        switch (entry.level) {
            case 'error':
                console.error(message, entry.details);
                break;
            case 'warn':
                console.warn(message, entry.details);
                break;
            case 'info':
                console.info(message, entry.details);
                break;
            case 'debug':
                console.debug(message, entry.details);
                break;
        }
    }
    shouldLog(level) {
        const levels = ['debug', 'info', 'warn', 'error'];
        const configLevel = levels.indexOf(this.config.logLevel);
        const messageLevel = levels.indexOf(level);
        return messageLevel >= configLevel;
    }
    generateLogId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    async cleanupOldLogs() {
        // Implementation for cleaning up old log files
        // This would typically use Node.js fs module
        console.log('Cleaning up logs older than', this.config.retentionDays, 'days');
    }
    getLogLevel() {
        return this.config.logLevel;
    }
    setLogLevel(level) {
        this.config.logLevel = level;
    }
    dispose() {
        if (this.flushInterval) {
            clearInterval(this.flushInterval);
            this.flushInterval = null;
        }
        this.flushLogs().catch(console.error);
    }
}
exports.AuditLogger = AuditLogger;
