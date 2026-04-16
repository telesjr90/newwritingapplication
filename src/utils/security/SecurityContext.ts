export class SecurityContext {
  private sessions: Map<string, string> = new Map(); // token -> userId

  async validateSession(token: string): Promise<string | null> {
    return this.sessions.get(token) || null;
  }

  async createSession(userId: string): Promise<string> {
    const token = this.generateToken();
    this.sessions.set(token, userId);
    return token;
  }

  async invalidateSession(token: string): Promise<void> {
    this.sessions.delete(token);
  }

  private generateToken(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  dispose(): void {
    this.sessions.clear();
  }
}
