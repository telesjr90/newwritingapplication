"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockData = exports.testConfig = void 0;
exports.testConfig = {
    api: {
        baseUrl: 'http://localhost:3000',
        timeout: 5000,
        mockDelay: 100
    },
    auth: {
        mockUser: {
            id: 'test-user-1',
            email: 'test@example.com',
            name: 'Test User'
        },
        mockToken: 'mock-jwt-token'
    },
    narrative: {
        maxCharacters: 10,
        maxPlotPoints: 20,
        defaultSceneName: 'Scene 1'
    },
    performance: {
        sampleRate: 1,
        thresholds: {
            apiLatency: 100,
            renderTime: 50,
            memoryUsage: 1000000
        }
    }
};
exports.mockData = {
    characters: [
        {
            id: 'char-1',
            name: 'John Doe',
            type: 'protagonist',
            description: 'Main character'
        },
        {
            id: 'char-2',
            name: 'Jane Smith',
            type: 'antagonist',
            description: 'Villain'
        }
    ],
    plotPoints: [
        {
            id: 'plot-1',
            title: 'Introduction',
            description: 'Story begins',
            sequence: 1
        },
        {
            id: 'plot-2',
            title: 'Conflict',
            description: 'Main conflict emerges',
            sequence: 2
        }
    ]
};
