"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { WebSocketClient } from '../../api/websocket';
import WebSocket from 'ws';

vi.mock('ws');

describe('WebSocket Client', () => {
    let client;
    const mockUrl = 'ws://localhost:8080';
    const mockMessage = { type: 'test', data: { foo: 'bar' } };

    beforeEach(() => {
        client = new WebSocketClient(mockUrl);
    });

    afterEach(() => {
        client.disconnect();
    });

    it('connects successfully', () => {
        client.connect();
        expect(WebSocket).toHaveBeenCalledWith(mockUrl);
    });

    it('sends messages correctly', () => {
        client.connect();
        client.send(mockMessage);
        expect(client.ws.send).toHaveBeenCalledWith(JSON.stringify(mockMessage));
    });

    it('receives messages correctly', () => {
        const mockCallback = vi.fn();
        client.onMessage(mockCallback);
        client.connect();

        // Simulate receiving a message
        const mockEvent = { data: JSON.stringify(mockMessage) };
        client.ws.onmessage(mockEvent);

        expect(mockCallback).toHaveBeenCalledWith(mockMessage);
    });

    it('handles connection errors', () => {
        const mockErrorCallback = vi.fn();
        client.onError(mockErrorCallback);
        client.connect();

        // Simulate connection error
        const mockError = new Error('Connection failed');
        client.ws.onerror(mockError);

        expect(mockErrorCallback).toHaveBeenCalledWith(mockError);
    });

    it('handles reconnection', () => {
        vi.useFakeTimers();
        client.connect();

        // Simulate disconnection
        client.ws.onclose();
        vi.runOnlyPendingTimers();

        expect(WebSocket).toHaveBeenCalledTimes(2);
        vi.useRealTimers();
    });

    it('disconnects properly', () => {
        client.connect();
        client.disconnect();
        expect(client.ws.close).toHaveBeenCalled();
    });

    it('handles malformed messages', () => {
        const mockCallback = vi.fn();
        client.onMessage(mockCallback);
        client.connect();

        // Simulate receiving malformed JSON
        const mockEvent = { data: 'invalid json' };
        client.ws.onmessage(mockEvent);

        expect(mockCallback).not.toHaveBeenCalled();
    });

    it('maintains connection state', () => {
        expect(client.isConnected()).toBe(false);
        client.connect();
        client.ws.readyState = WebSocket.OPEN;
        expect(client.isConnected()).toBe(true);
        client.disconnect();
        client.ws.readyState = WebSocket.CLOSED;
        expect(client.isConnected()).toBe(false);
    });

    it('queues messages when disconnected', () => {
        client.send(mockMessage);
        client.connect();
        expect(client.ws.send).toHaveBeenCalledWith(JSON.stringify(mockMessage));
    });

    it('handles multiple message handlers', () => {
        const mockCallback1 = vi.fn();
        const mockCallback2 = vi.fn();
        client.onMessage(mockCallback1);
        client.onMessage(mockCallback2);
        client.connect();

        // Simulate receiving a message
        const mockEvent = { data: JSON.stringify(mockMessage) };
        client.ws.onmessage(mockEvent);

        expect(mockCallback1).toHaveBeenCalledWith(mockMessage);
        expect(mockCallback2).toHaveBeenCalledWith(mockMessage);
    });
});
