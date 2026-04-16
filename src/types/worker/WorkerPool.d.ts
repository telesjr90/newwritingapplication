declare module './WorkerPool' {
  export interface WorkerTask {
    id: string;
    type: string;
    data: {
      text?: string;
      options?: {
        [key: string]: any;
      };
      [key: string]: any;
    };
    priority?: number;
    status?: 'pending' | 'processing' | 'completed' | 'failed';
    result?: any;
    error?: Error;
  }

  export interface WorkerPool {
    addTask: (task: WorkerTask) => Promise<any>;
    removeTask: (taskId: string) => void;
    getTask: (taskId: string) => WorkerTask | undefined;
    getTasks: () => WorkerTask[];
    clear: () => void;
  }
} 