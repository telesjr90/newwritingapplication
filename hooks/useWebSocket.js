"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useWebSocket = useWebSocket;
const react_1 = require("react");
const monitoring_1 = require("../services/monitoring");
function useWebSocket(options) {
    const [lastMessage, setLastMessage] = (0, react_1.useState)(null);
    const [readyState, setReadyState] = (0, react_1.useState)(WebSocket.CONNECTING);
    const wsRef = (0, react_1.useRef)(null);
    const reconnectAttemptsRef = (0, react_1.useRef)(0);
    const maxReconnectAttempts = options.reconnectAttempts || 5;
    const reconnectInterval = options.reconnectInterval || 3000;
    const connect = (0, react_1.useCallback)(() => {
        try {
            const ws = new WebSocket(options.url);
            wsRef.current = ws;
            ws.onopen = () => {
                setReadyState(WebSocket.OPEN);
                reconnectAttemptsRef.current = 0;
                options.onOpen?.();
                monitoring_1.monitoring.logEvent('websocket_connected');
            };
            ws.onclose = () => {
                setReadyState(WebSocket.CLOSED);
                options.onClose?.();
                monitoring_1.monitoring.logEvent('websocket_disconnected');
                // Attempt reconnection
                if (reconnectAttemptsRef.current < maxReconnectAttempts) {
                    reconnectAttemptsRef.current += 1;
                    setTimeout(connect, reconnectInterval);
                }
            };
            ws.onerror = (error) => {
                options.onError?.(error);
                monitoring_1.monitoring.logError('websocket_error', { error });
            };
            ws.onmessage = (event) => {
                setLastMessage(event.data);
                monitoring_1.monitoring.logEvent('websocket_message_received', {
                    size: event.data.length
                });
            };
        }
        catch (error) {
            monitoring_1.monitoring.logError('websocket_connection_error', { error });
        }
    }, [options, maxReconnectAttempts, reconnectInterval]);
    (0, react_1.useEffect)(() => {
        connect();
        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, [connect]);
    const sendMessage = (0, react_1.useCallback)((data) => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
            const message = JSON.stringify(data);
            wsRef.current.send(message);
            monitoring_1.monitoring.logEvent('websocket_message_sent', {
                size: message.length
            });
        }
    }, []);
    return {
        lastMessage,
        readyState,
        sendMessage
    };
}
