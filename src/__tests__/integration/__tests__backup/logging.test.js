"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { LoggingService } from '../../services/logging';
import { monitoring } from '../../services/monitoring';
import { db } from '../../database';

vi.mock('../../services/monitoring');
vi.mock('../../database');

describe('Logging Service Integration', () => {
    let loggingService;
    const testLogEntry = {
        level: 'info',
        message: 'Test log message',
        context: { userId: 'user123' }
    };

    beforeEach(() => {
        vi.clearAllMocks();
        loggingService = new LoggingService();
    });

    afterEach(async () => {
        await loggingService.clearLogs();
    });

    it('logs messages with different levels', async () => {
        await loggingService.log('info', 'Info message');
        await loggingService.log('warn', 'Warning message');
        await loggingService.log('error', 'Error message');

        const logs = await loggingService.getLogs();
        expect(logs).toHaveLength(3);
        expect(logs.map(log => log.level)).toEqual(['info', 'warn', 'error']);
    });

    it('includes timestamps in logs', async () => {
        await loggingService.log(testLogEntry.level, testLogEntry.message);

        const logs = await loggingService.getLogs();
        expect(logs[0]).toEqual(expect.objectContaining({
            timestamp: expect.any(Date)
        }));
    });

    it('supports log filtering', async () => {
        await loggingService.log('info', 'Info message 1');
        await loggingService.log('error', 'Error message');
        await loggingService.log('info', 'Info message 2');

        const infoLogs = await loggingService.getLogs({ level: 'info' });
        expect(infoLogs).toHaveLength(2);
        expect(infoLogs.every(log => log.level === 'info')).toBe(true);
    });

    it('handles structured logging', async () => {
        const structuredLog = {
            level: 'info',
            message: 'User action',
            context: {
                userId: 'user123',
                action: 'login',
                metadata: {
                    ip: '127.0.0.1',
                    userAgent: 'test-agent'
                }
            }
        };

        await loggingService.log(structuredLog.level, structuredLog.message, structuredLog.context);

        const logs = await loggingService.getLogs();
        expect(logs[0].context).toEqual(structuredLog.context);
    });

    it('supports log rotation', async () => {
        const maxLogs = loggingService.getMaxLogs();
        
        for (let i = 0; i < maxLogs + 1; i++) {
            await loggingService.log('info', `Log message ${i}`);
        }

        const logs = await loggingService.getLogs();
        expect(logs).toHaveLength(maxLogs);
        expect(logs[0].message).toBe('Log message 1');
    });

    it('handles log streaming', async () => {
        const logEntries = [];
        const unsubscribe = loggingService.subscribe(log => {
            logEntries.push(log);
        });

        await loggingService.log('info', 'First message');
        await loggingService.log('info', 'Second message');

        unsubscribe();
        await loggingService.log('info', 'Third message');

        expect(logEntries).toHaveLength(2);
    });

    it('supports log aggregation', async () => {
        const logs = [
            { level: 'error', message: 'Error 1', context: { service: 'auth' } },
            { level: 'error', message: 'Error 2', context: { service: 'auth' } },
            { level: 'error', message: 'Error 3', context: { service: 'api' } }
        ];

        for (const log of logs) {
            await loggingService.log(log.level, log.message, log.context);
        }

        const aggregation = await loggingService.getAggregatedLogs('service');
        expect(aggregation).toEqual({
            auth: 2,
            api: 1
        });
    });

    it('handles log search', async () => {
        await loggingService.log('info', 'User login successful');
        await loggingService.log('error', 'Login failed');
        await loggingService.log('info', 'User logout');

        const searchResults = await loggingService.searchLogs('login');
        expect(searchResults).toHaveLength(2);
        expect(searchResults.every(log => 
            log.message.toLowerCase().includes('login')
        )).toBe(true);
    });

    it('supports log export', async () => {
        const logs = [
            { level: 'info', message: 'Log 1' },
            { level: 'warn', message: 'Log 2' },
            { level: 'error', message: 'Log 3' }
        ];

        for (const log of logs) {
            await loggingService.log(log.level, log.message);
        }

        const exported = await loggingService.exportLogs('json');
        const parsed = JSON.parse(exported);
        expect(parsed).toHaveLength(3);
        expect(parsed[0]).toEqual(expect.objectContaining(logs[0]));
    });

    it('handles concurrent logging', async () => {
        const logPromises = Array(10).fill(null).map((_, i) => 
            loggingService.log('info', `Concurrent log ${i}`)
        );

        await Promise.all(logPromises);
        const logs = await loggingService.getLogs();

        expect(logs).toHaveLength(10);
        expect(new Set(logs.map(log => log.message)).size).toBe(10);
    });
}); 