// src/tests/imports.test.ts
import { SessionsClient } from '@google-cloud/dialogflow';
import axios from 'axios';
import firebase from 'firebase/app';
import 'firebase/auth';
import 'firebase/database';
import { render } from './test-utils';
import { NarrativeProvider, useNarrative } from '../contexts/NarrativeContext';
import { performanceMonitor } from '../utils/performance';
import { errorTracker } from '../utils/errorTracking';
import { narrativeCache, userCache } from '../utils/cache';
import { securityService } from '../utils/security';
import { mockData } from '../config/test';

describe('Import Tests', () => {
    it('should import all dependencies correctly', () => {
        expect(SessionsClient).toBeDefined();
        expect(axios).toBeDefined();
        expect(firebase.app).toBeDefined();
    });

    it('imports test utilities correctly', () => {
        expect(render).toBeDefined();
    });

    it('imports context correctly', () => {
        expect(NarrativeProvider).toBeDefined();
        expect(useNarrative).toBeDefined();
    });

    it('imports utilities correctly', () => {
        expect(performanceMonitor).toBeDefined();
        expect(errorTracker).toBeDefined();
        expect(narrativeCache).toBeDefined();
        expect(userCache).toBeDefined();
        expect(securityService).toBeDefined();
    });

    it('imports mock data correctly', () => {
        expect(mockData.characters).toBeDefined();
        expect(mockData.plotPoints).toBeDefined();
        expect(Array.isArray(mockData.characters)).toBe(true);
        expect(Array.isArray(mockData.plotPoints)).toBe(true);
    });
});