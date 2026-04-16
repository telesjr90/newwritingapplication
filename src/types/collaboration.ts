export interface User {
  id: string;
  name: string;
  avatar?: string;
  status: 'online' | 'offline' | 'away';
  lastActive: Date;
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  timestamp: Date;
  replyTo?: string;
  reactions: Record<string, string[]>; // emoji -> userIds
}

export interface Version {
  id: string;
  userId: string;
  timestamp: Date;
  changes: {
    type: 'patterns' | 'biases' | 'heuristics';
    action: 'add' | 'update' | 'delete';
    data: any;
  }[];
  message: string;
}

export interface CollaborationState {
  users: User[];
  activeUsers: Set<string>;
  comments: Record<string, Comment[]>; // analysisId -> comments
  versions: Record<string, Version[]>; // analysisId -> versions
  currentVersion: string | null;
  pendingChanges: boolean;
} 