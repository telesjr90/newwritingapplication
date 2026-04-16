import { io, Socket } from 'socket.io-client';
import { cacheService } from '../../cache/CacheService';
import { authService } from '../../security/AuthService';
import { encryptionService } from '../../security/EncryptionService';
import SecureWebSocketService from '../SecureWebSocketService';

// Mock dependencies
jest.mock('socket.io-client');
jest.mock('../../security/AuthService');
jest.mock('../../security/EncryptionService');
jest.mock('../../cache/CacheService');

describe('SecureWebSocketService', () => {
  let service: SecureWebSocketService;
  let mockSocket: jest.Mocked<Socket>;
  const baseUrl = 'wss://test.example.com';

  const mockUser = {
    id: '123',
    username: 'testuser',
  };

  const mockPresence = {
    userId: '123',
    username: 'testuser',
    status: 'online',
    cursor: { line: 1, column: 1 },
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock Socket.io
    mockSocket = {
      on: jest.fn(),
      emit: jest.fn(),
      connect: jest.fn(),
      disconnect: jest.fn(),
      connected: true,
    } as unknown as jest.Mocked<Socket>;
    (io as jest.Mock).mockReturnValue(mockSocket);

    // Mock AuthService
    (authService.isAuthenticated as jest.Mock).mockReturnValue(true);
    (authService.getAuthHeaders as jest.Mock).mockReturnValue({
      Authorization: 'Bearer test-token',
    });

    // Mock EncryptionService
    (encryptionService.encrypt as jest.Mock).mockImplementation(data => JSON.stringify(data));
    (encryptionService.decrypt as jest.Mock).mockImplementation(data => JSON.parse(data));

    service = new SecureWebSocketService(baseUrl, {
      secure: true,
      encryption: true,
    });
  });

  describe('connection', () => {
    it('should connect successfully with auth token', async () => {
      await service.connect();

      expect(io).toHaveBeenCalledWith(
        baseUrl,
        expect.objectContaining({
          auth: { token: 'Bearer test-token' },
          secure: true,
        })
      );
    });

    it('should throw error if not authenticated', async () => {
      (authService.isAuthenticated as jest.Mock).mockReturnValue(false);

      await expect(service.connect()).rejects.toThrow('User must be authenticated');
    });

    it('should handle connection error', async () => {
      const error = new Error('Connection failed');
      mockSocket.on.mockImplementation((event, callback) => {
        if (event === 'connect_error') {
          callback(error);
        }
      });

      await expect(service.connect()).rejects.toThrow('Connection failed');
    });
  });

  describe('event handling', () => {
    beforeEach(async () => {
      await service.connect();
    });

    it('should handle presence updates', () => {
      const mockCallback = jest.fn();
      service.on('presence:updated', mockCallback);

      // Simulate presence update event
      const eventCallback = mockSocket.on.mock.calls.find(
        call => call[0] === 'presence:update'
      )?.[1];
      eventCallback?.(JSON.stringify(mockPresence));

      expect(mockCallback).toHaveBeenCalled();
      expect(cacheService.set).toHaveBeenCalledWith(
        `presence:${mockPresence.userId}`,
        mockPresence
      );
    });

    it('should handle document changes', () => {
      const mockCallback = jest.fn();
      service.on('document:changed', mockCallback);

      const mockChange = {
        documentId: 'doc1',
        changes: [{ type: 'insert', text: 'test' }],
      };

      // Simulate document change event
      const eventCallback = mockSocket.on.mock.calls.find(
        call => call[0] === 'document:change'
      )?.[1];
      eventCallback?.(JSON.stringify(mockChange));

      expect(mockCallback).toHaveBeenCalled();
      expect(cacheService.cacheDocumentChanges).toHaveBeenCalled();
    });

    it('should handle cursor updates', () => {
      const mockCallback = jest.fn();
      service.on('presence:updated', mockCallback);

      const mockCursor = {
        userId: '123',
        cursor: { line: 2, column: 3 },
      };

      // Simulate cursor update event
      const eventCallback = mockSocket.on.mock.calls.find(
        call => call[0] === 'document:cursor'
      )?.[1];
      eventCallback?.(JSON.stringify(mockCursor));

      expect(mockCallback).toHaveBeenCalled();
    });
  });

  describe('message sending', () => {
    beforeEach(async () => {
      await service.connect();
      mockSocket.emit.mockImplementation((event, data, callback) => {
        callback?.();
      });
    });

    it('should send encrypted presence update', async () => {
      await service.updatePresence({ status: 'away' });

      expect(mockSocket.emit).toHaveBeenCalledWith(
        'presence:update',
        expect.any(String),
        expect.any(Function)
      );
      expect(encryptionService.encrypt).toHaveBeenCalled();
    });

    it('should send encrypted document change', async () => {
      const change = {
        documentId: 'doc1',
        changes: [{ type: 'insert', text: 'test' }],
      };

      await service.sendDocumentChange(change);

      expect(mockSocket.emit).toHaveBeenCalledWith(
        'document:change',
        expect.any(String),
        expect.any(Function)
      );
      expect(encryptionService.encrypt).toHaveBeenCalled();
    });

    it('should queue messages when disconnected', async () => {
      mockSocket.connected = false;

      await service.updatePresence({ status: 'away' });
      expect(mockSocket.emit).not.toHaveBeenCalled();

      mockSocket.connected = true;
      // Trigger reconnection
      const connectCallback = mockSocket.on.mock.calls.find(call => call[0] === 'connect')?.[1];
      connectCallback?.();

      expect(mockSocket.emit).toHaveBeenCalled();
    });
  });

  describe('document management', () => {
    beforeEach(async () => {
      await service.connect();
    });

    it('should join document', async () => {
      await service.joinDocument('doc1');

      expect(mockSocket.emit).toHaveBeenCalledWith(
        'document:join',
        expect.any(String),
        expect.any(Function)
      );
    });

    it('should leave document', async () => {
      await service.leaveDocument('doc1');

      expect(mockSocket.emit).toHaveBeenCalledWith(
        'document:leave',
        expect.any(String),
        expect.any(Function)
      );
    });
  });

  describe('utility methods', () => {
    it('should return active users', async () => {
      await service.connect();
      service['presenceMap'].set('123', mockPresence);

      const activeUsers = service.getActiveUsers();
      expect(activeUsers).toHaveLength(1);
      expect(activeUsers[0]).toEqual(mockPresence);
    });

    it('should check connection status', () => {
      expect(service.isConnected()).toBe(true);

      mockSocket.connected = false;
      expect(service.isConnected()).toBe(false);
    });

    it('should handle disconnection', () => {
      service.disconnect();

      expect(mockSocket.disconnect).toHaveBeenCalled();
      expect(service['socket']).toBeNull();
      expect(service['presenceMap'].size).toBe(0);
      expect(service['messageQueue']).toHaveLength(0);
    });
  });
});
