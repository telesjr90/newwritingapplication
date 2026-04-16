interface EditorErrorHandler {
  // Critical errors
  handleCriticalError(error: Error): {
    saveState(): Promise<void>;
    recoverEditor(): Promise<void>;
    notifyUser(message: string): void;
  };

  // Performance degradation
  handlePerformanceDegradation(): {
    optimizeMemory(): void;
    notifyUserOfIssue(): void;
    suggestWorkarounds(): string[];
  };
}
