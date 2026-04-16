"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useCollaboration = void 0;
const react_1 = require("react");
const socket_io_client_1 = require("socket.io-client");
const useCollaboration = () => {
    const [socket, setSocket] = (0, react_1.useState)(null);
    const [session, setSession] = (0, react_1.useState)(null);
    const [users, setUsers] = (0, react_1.useState)([]);
    const [cursor, setCursor] = (0, react_1.useState)(null);
    const [comments, setComments] = (0, react_1.useState)([]);
    const [suggestions, setSuggestions] = (0, react_1.useState)([]);
    (0, react_1.useEffect)(() => {
        const newSocket = (0, socket_io_client_1.io)(process.env.COLLABORATION_SERVER_URL || '');
        setSocket(newSocket);
        return () => {
            newSocket.close();
        };
    }, []);
    const sendUpdate = (0, react_1.useCallback)((update) => {
        if (!socket)
            return;
        socket.emit('update', update);
    }, [socket]);
    (0, react_1.useEffect)(() => {
        if (!socket)
            return;
        socket.on('userJoined', (user) => {
            setUsers(prev => [...prev, user]);
        });
        socket.on('userLeft', (userId) => {
            setUsers(prev => prev.filter(u => u.id !== userId));
        });
        socket.on('update', (update) => {
            switch (update.type) {
                case 'cursor':
                    setUsers(prev => prev.map(u => u.id === update.userId
                        ? { ...u, cursor: update.data }
                        : u));
                    break;
                case 'comment':
                    setComments(prev => [...prev, update.data]);
                    break;
                case 'suggestion':
                    setSuggestions(prev => [...prev, update.data]);
                    break;
            }
        });
    }, [socket]);
    return {
        session,
        users,
        sendUpdate,
        cursor,
        setCursor,
        comments,
        addComment: (comment) => {
            setComments(prev => [...prev, comment]);
            sendUpdate({
                type: 'comment',
                userId: session?.users[0].id || '',
                timestamp: new Date(),
                data: comment
            });
        },
        suggestions,
        addSuggestion: (suggestion) => {
            setSuggestions(prev => [...prev, suggestion]);
            sendUpdate({
                type: 'suggestion',
                userId: session?.users[0].id || '',
                timestamp: new Date(),
                data: suggestion
            });
        }
    };
};
exports.useCollaboration = useCollaboration;
