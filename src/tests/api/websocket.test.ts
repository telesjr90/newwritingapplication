import { AnalysisWebSocket } from '../../api/websocket/analysisSocket';
import WebSocket from 'ws';

// Mock WebSocket
jest.mock('ws');

describe('AnalysisWebSocket', () => {
    let socket: AnalysisWebSocket;
    
    beforeEach(() => {
        socket = new AnalysisWebSocket('ws://test');
    });

    test('should connect successfully', (done) => {
        socket.on('connected', () => {
            expect(socket.isConnected()).toBe(true);
            done();
        });

        socket.connect();
        
        // Simulate WebSocket connection
        const mockWs = (WebSocket as jest.Mock).mock.instances[0];
        mockWs.emit('open');
    });

    test('should handle analysis progress', (done) => {
        const progressData = { progress: 0.5 };
        
        socket.on('progress', (data) => {
            expect(data).toEqual(progressData);
            done();
        });

        socket.connect();
        
        const mockWs = (WebSocket as jest.Mock).mock.instances[0];
        mockWs.emit('message', JSON.stringify({
            type: 'ANALYSIS_PROGRESS',
            payload: progressData,
        }));
    });

    test('should handle analysis completion', (done) => {
        const analysisResult = {
            throughlines: {},
            structure: {},
            elements: {},
            metadata: { version: '1.0' },
        };

        socket.on('complete', (result) => {
            expect(result).toEqual(analysisResult);
            done();
        });

        socket.connect();
        
        const mockWs = (WebSocket as jest.Mock).mock.instances[0];
        mockWs.emit('message', JSON.stringify({
            type: 'ANALYSIS_COMPLETE',
            payload: analysisResult,
        }));
    });

    test('should handle reconnection', () => {
        jest.useFakeTimers();
        
        socket.connect();
        
        const mockWs = (WebSocket as jest.Mock).mock.instances[0];
        mockWs.emit('close');
        
        jest.runOnlyPendingTimers();
        
        expect(WebSocket).toHaveBeenCalledTimes(2);
    });
}); 