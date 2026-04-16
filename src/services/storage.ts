const CONTENT_KEY = 'editor_content';
const LAST_SAVED_KEY = 'editor_last_saved';

export class StorageService {
  static async saveContent(content: string): Promise<void> {
    try {
      localStorage.setItem(CONTENT_KEY, content);
      localStorage.setItem(LAST_SAVED_KEY, new Date().toISOString());
    } catch (error) {
      console.error('Failed to save content:', error);
      throw error;
    }
  }

  static loadContent(): string | null {
    try {
      return localStorage.getItem(CONTENT_KEY);
    } catch (error) {
      console.error('Failed to load content:', error);
      return null;
    }
  }

  static getLastSaved(): Date | null {
    try {
      const lastSaved = localStorage.getItem(LAST_SAVED_KEY);
      return lastSaved ? new Date(lastSaved) : null;
    } catch (error) {
      console.error('Failed to get last saved timestamp:', error);
      return null;
    }
  }

  static clearContent(): void {
    try {
      localStorage.removeItem(CONTENT_KEY);
      localStorage.removeItem(LAST_SAVED_KEY);
    } catch (error) {
      console.error('Failed to clear content:', error);
    }
  }
}
