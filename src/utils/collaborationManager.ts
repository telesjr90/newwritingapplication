import { logger } from '@/utils/logging/config';
import { performanceMonitor } from '@/utils/performance/monitor';
import { UserExperienceManager } from '@/utils/userExperienceManager';
import { ErrorHandler } from '@/utils/errorHandler';

interface Collaborator {
    userId: string;
    role: 'owner' | 'editor' | 'reviewer' | 'viewer';
    permissions: Set<string>;
    lastActive: number;
    status: 'online' | 'offline' | 'away';
}

interface Comment {
    id: string;
    userId: string;
    timestamp: number;
    content: string;
    location: {
        startLine: number;
        endLine: number;
        startChar: number;
        endChar: number;
    };
    type: 'suggestion' | 'feedback' | 'question' | 'general';
    status: 'open' | 'resolved' | 'rejected';
    replies: Comment[];
    reactions: Map<string, Set<string>>; // emoji -> set of userIds
}

interface DocumentVersion {
    id: string;
    timestamp: number;
    userId: string;
    changes: Array<{
        type: 'insert' | 'delete' | 'modify';
        content: string;
        location: {
            startLine: number;
            endLine: number;
            startChar: number;
            endChar: number;
        };
    }>;
    metadata: {
        description?: string;
        tags?: string[];
    };
}

interface CollaborationSession {
    documentId: string;
    activeCollaborators: Map<string, Collaborator>;
    comments: Map<string, Comment>;
    versionHistory: DocumentVersion[];
    lastModified: number;
    settings: {
        autoSave: boolean;
        realTimeSyncing: boolean;
        commentNotifications: boolean;
        conflictResolution: 'manual' | 'auto';
    };
}

export class CollaborationManager {
    private static instance: CollaborationManager;
    private readonly userExperience: UserExperienceManager;
    private readonly errorHandler: ErrorHandler;
    private readonly activeSessions: Map<string, CollaborationSession> = new Map();
    private readonly userSessions: Map<string, Set<string>> = new Map(); // userId -> set of documentIds
    private readonly documentLocks: Map<string, { userId: string; timestamp: number }> = new Map();
    private readonly changeBuffer: Map<string, DocumentVersion[]> = new Map();

    private constructor() {
        this.userExperience = UserExperienceManager.getInstance();
        this.errorHandler = ErrorHandler.getInstance();
    }

    static getInstance(): CollaborationManager {
        if (!CollaborationManager.instance) {
            CollaborationManager.instance = new CollaborationManager();
        }
        return CollaborationManager.instance;
    }

    startCollaboration(
        documentId: string,
        userId: string,
        initialSettings?: Partial<CollaborationSession['settings']>
    ): void {
        const measurementId = 'collaboration-start';
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Initialize session if it doesn't exist
            if (!this.activeSessions.has(documentId)) {
                const session: CollaborationSession = {
                    documentId,
                    activeCollaborators: new Map(),
                    comments: new Map(),
                    versionHistory: [],
                    lastModified: Date.now(),
                    settings: {
                        autoSave: true,
                        realTimeSyncing: true,
                        commentNotifications: true,
                        conflictResolution: 'auto',
                        ...initialSettings
                    }
                };
                this.activeSessions.set(documentId, session);
            }

            // Add user to session
            const session = this.activeSessions.get(documentId)!;
            session.activeCollaborators.set(userId, {
                userId,
                role: session.activeCollaborators.size === 0 ? 'owner' : 'editor',
                permissions: new Set(['read', 'write', 'comment']),
                lastActive: Date.now(),
                status: 'online'
            });

            // Track user's sessions
            if (!this.userSessions.has(userId)) {
                this.userSessions.set(userId, new Set());
            }
            this.userSessions.get(userId)!.add(documentId);

            // Initialize change buffer
            if (!this.changeBuffer.has(documentId)) {
                this.changeBuffer.set(documentId, []);
            }

            // Track collaboration start
            this.userExperience.trackUserAction(userId, {
                type: 'collaboration_start',
                successful: true,
                context: {
                    documentId,
                    role: session.activeCollaborators.get(userId)!.role
                }
            });

            logger.info('Started collaboration session', {
                userId,
                documentId,
                collaborators: session.activeCollaborators.size
            });

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'CollaborationManager',
                operation: 'startCollaboration',
                timestamp: Date.now()
            });
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    addComment(
        documentId: string,
        userId: string,
        comment: Omit<Comment, 'id' | 'timestamp' | 'replies' | 'reactions' | 'status'>
    ): string {
        const measurementId = 'add-comment';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const session = this.activeSessions.get(documentId);
            if (!session) {throw new Error('Session not found');}

            const commentId = `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            const newComment: Comment = {
                ...comment,
                id: commentId,
                timestamp: Date.now(),
                replies: [],
                reactions: new Map(),
                status: 'open'
            };

            session.comments.set(commentId, newComment);
            session.lastModified = Date.now();

            // Notify other collaborators
            if (session.settings.commentNotifications) {
                this.notifyCollaborators(documentId, {
                    type: 'new_comment',
                    userId,
                    commentId,
                    location: comment.location
                });
            }

            // Track comment addition
            this.userExperience.trackUserAction(userId, {
                type: 'add_comment',
                successful: true,
                context: {
                    documentId,
                    commentId,
                    commentType: comment.type
                }
            });

            logger.info('Added comment', {
                userId,
                documentId,
                commentId,
                type: comment.type
            });

            return commentId;

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'CollaborationManager',
                operation: 'addComment',
                timestamp: Date.now()
            });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    recordChange(
        documentId: string,
        userId: string,
        change: Omit<DocumentVersion, 'id' | 'timestamp' | 'userId'>
    ): void {
        const measurementId = 'record-change';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const session = this.activeSessions.get(documentId);
            if (!session) {throw new Error('Session not found');}

            // Check for lock
            const lock = this.documentLocks.get(documentId);
            if (lock && lock.userId !== userId) {
                throw new Error('Document is locked by another user');
            }

            const version: DocumentVersion = {
                ...change,
                id: `version_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                timestamp: Date.now(),
                userId
            };

            // Add to change buffer
            const buffer = this.changeBuffer.get(documentId)!;
            buffer.push(version);

            // Auto-save if enabled
            if (session.settings.autoSave && buffer.length >= 5) {
                this.flushChangeBuffer(documentId);
            }

            // Update session
            session.lastModified = Date.now();
            session.activeCollaborators.get(userId)!.lastActive = Date.now();

            // Notify other collaborators if real-time syncing is enabled
            if (session.settings.realTimeSyncing) {
                this.notifyCollaborators(documentId, {
                    type: 'document_change',
                    userId,
                    changes: version.changes
                });
            }

            // Track change
            this.userExperience.trackUserAction(userId, {
                type: 'document_change',
                successful: true,
                context: {
                    documentId,
                    changeCount: version.changes.length
                }
            });

            logger.info('Recorded document change', {
                userId,
                documentId,
                changeCount: version.changes.length
            });

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'CollaborationManager',
                operation: 'recordChange',
                timestamp: Date.now()
            });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private flushChangeBuffer(documentId: string): void {
        const buffer = this.changeBuffer.get(documentId)!;
        const session = this.activeSessions.get(documentId)!;

        // Merge changes into version history
        session.versionHistory.push(...buffer);

        // Clear buffer
        buffer.length = 0;

        logger.info('Flushed change buffer', {
            documentId,
            changeCount: session.versionHistory.length
        });
    }

    private notifyCollaborators(
        documentId: string,
        notification: {
            type: string;
            userId: string;
            [key: string]: any;
        }
    ): void {
        const session = this.activeSessions.get(documentId)!;

        // In a real implementation, this would use WebSocket or similar
        // to notify other collaborators in real-time
        logger.info('Notifying collaborators', {
            documentId,
            notification
        });
    }

    resolveComment(
        documentId: string,
        commentId: string,
        userId: string,
        resolution: 'resolved' | 'rejected'
    ): void {
        const measurementId = 'resolve-comment';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const session = this.activeSessions.get(documentId);
            if (!session) {throw new Error('Session not found');}

            const comment = session.comments.get(commentId);
            if (!comment) {throw new Error('Comment not found');}

            comment.status = resolution;
            session.lastModified = Date.now();

            // Notify collaborators
            if (session.settings.commentNotifications) {
                this.notifyCollaborators(documentId, {
                    type: 'comment_resolved',
                    userId,
                    commentId,
                    resolution
                });
            }

            // Track resolution
            this.userExperience.trackUserAction(userId, {
                type: 'resolve_comment',
                successful: true,
                context: {
                    documentId,
                    commentId,
                    resolution
                }
            });

            logger.info('Resolved comment', {
                userId,
                documentId,
                commentId,
                resolution
            });

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'CollaborationManager',
                operation: 'resolveComment',
                timestamp: Date.now()
            });
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    updateCollaboratorStatus(
        documentId: string,
        userId: string,
        status: Collaborator['status']
    ): void {
        const session = this.activeSessions.get(documentId);
        if (!session) {return;}

        const collaborator = session.activeCollaborators.get(userId);
        if (!collaborator) {return;}

        collaborator.status = status;
        collaborator.lastActive = Date.now();

        // Notify other collaborators
        this.notifyCollaborators(documentId, {
            type: 'status_change',
            userId,
            status
        });

        logger.info('Updated collaborator status', {
            userId,
            documentId,
            status
        });
    }

    lockDocument(
        documentId: string,
        userId: string,
        duration: number = 30000 // 30 seconds default
    ): void {
        const session = this.activeSessions.get(documentId);
        if (!session) {throw new Error('Session not found');}

        this.documentLocks.set(documentId, {
            userId,
            timestamp: Date.now() + duration
        });

        // Notify collaborators
        this.notifyCollaborators(documentId, {
            type: 'document_locked',
            userId,
            duration
        });

        // Set timeout to release lock
        setTimeout(() => {
            this.releaseLock(documentId, userId);
        }, duration);

        logger.info('Locked document', {
            userId,
            documentId,
            duration
        });
    }

    private releaseLock(documentId: string, userId: string): void {
        const lock = this.documentLocks.get(documentId);
        if (lock && lock.userId === userId) {
            this.documentLocks.delete(documentId);

            // Notify collaborators
            this.notifyCollaborators(documentId, {
                type: 'document_unlocked',
                userId
            });

            logger.info('Released document lock', {
                userId,
                documentId
            });
        }
    }

    getCollaborators(documentId: string): Collaborator[] {
        const session = this.activeSessions.get(documentId);
        if (!session) {return [];}

        return Array.from(session.activeCollaborators.values());
    }

    getComments(documentId: string): Comment[] {
        const session = this.activeSessions.get(documentId);
        if (!session) {return [];}

        return Array.from(session.comments.values());
    }

    getVersionHistory(documentId: string): DocumentVersion[] {
        const session = this.activeSessions.get(documentId);
        if (!session) {return [];}

        return [...session.versionHistory];
    }

    endCollaboration(documentId: string, userId: string): void {
        const measurementId = 'end-collaboration';
        performanceMonitor.startMeasurement(measurementId);

        try {
            const session = this.activeSessions.get(documentId);
            if (!session) {return;}

            // Flush any pending changes
            this.flushChangeBuffer(documentId);

            // Remove user from session
            session.activeCollaborators.delete(userId);
            this.userSessions.get(userId)?.delete(documentId);

            // Clean up if no collaborators left
            if (session.activeCollaborators.size === 0) {
                this.activeSessions.delete(documentId);
                this.changeBuffer.delete(documentId);
                this.documentLocks.delete(documentId);
            }

            // Track session end
            this.userExperience.trackUserAction(userId, {
                type: 'collaboration_end',
                successful: true,
                context: {
                    documentId,
                    duration: Date.now() - session.lastModified
                }
            });

            logger.info('Ended collaboration session', {
                userId,
                documentId,
                remainingCollaborators: session.activeCollaborators.size
            });

        } catch (error) {
            this.errorHandler.handleError(error as Error, {
                component: 'CollaborationManager',
                operation: 'endCollaboration',
                timestamp: Date.now()
            });
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }
} 
