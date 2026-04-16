export interface ResearchItem {
  id: string;
  title: string;
  content: string;
  source: string;
  url?: string;
  tags: string[];
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export interface Citation {
  id: string;
  researchItemId: string;
  documentId: string;
  location: {
    start: number;
    end: number;
  };
  format: 'APA' | 'MLA' | 'Chicago';
  text: string;
}

const STORAGE_KEY = 'writing_assistant_research';

interface ResearchStorage {
  items: ResearchItem[];
  citations: Citation[];
}

export class ResearchManager {
  private static instance: ResearchManager;
  private items: ResearchItem[] = [];
  private citations: Citation[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): ResearchManager {
    if (!ResearchManager.instance) {
      ResearchManager.instance = new ResearchManager();
    }
    return ResearchManager.instance;
  }

  private loadFromStorage(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: ResearchStorage = JSON.parse(stored);
      this.items = data.items;
      this.citations = data.citations;
    }
  }

  private saveToStorage(): void {
    const data: ResearchStorage = {
      items: this.items,
      citations: this.citations
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  // Research Item Management
  addResearchItem(item: Omit<ResearchItem, 'id' | 'createdAt' | 'updatedAt'>): ResearchItem {
    const newItem: ResearchItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    this.items.push(newItem);
    this.saveToStorage();
    return newItem;
  }

  updateResearchItem(id: string, updates: Partial<Omit<ResearchItem, 'id' | 'createdAt'>>): ResearchItem {
    const index = this.items.findIndex(item => item.id === id);
    if (index === -1) {
      throw new Error('Research item not found');
    }

    const updatedItem: ResearchItem = {
      ...this.items[index],
      ...updates,
      updatedAt: Date.now()
    };

    this.items[index] = updatedItem;
    this.saveToStorage();
    return updatedItem;
  }

  deleteResearchItem(id: string): void {
    const index = this.items.findIndex(item => item.id === id);
    if (index === -1) {
      throw new Error('Research item not found');
    }

    // Remove associated citations
    this.citations = this.citations.filter(citation => citation.researchItemId !== id);
    this.items.splice(index, 1);
    this.saveToStorage();
  }

  getResearchItem(id: string): ResearchItem | null {
    return this.items.find(item => item.id === id) || null;
  }

  getAllResearchItems(): ResearchItem[] {
    return [...this.items];
  }

  // Citation Management
  addCitation(citation: Omit<Citation, 'id'>): Citation {
    const newCitation: Citation = {
      ...citation,
      id: Math.random().toString(36).substr(2, 9)
    };

    this.citations.push(newCitation);
    this.saveToStorage();
    return newCitation;
  }

  updateCitation(id: string, updates: Partial<Omit<Citation, 'id'>>): Citation {
    const index = this.citations.findIndex(citation => citation.id === id);
    if (index === -1) {
      throw new Error('Citation not found');
    }

    const updatedCitation: Citation = {
      ...this.citations[index],
      ...updates
    };

    this.citations[index] = updatedCitation;
    this.saveToStorage();
    return updatedCitation;
  }

  deleteCitation(id: string): void {
    const index = this.citations.findIndex(citation => citation.id === id);
    if (index === -1) {
      throw new Error('Citation not found');
    }

    this.citations.splice(index, 1);
    this.saveToStorage();
  }

  getCitation(id: string): Citation | null {
    return this.citations.find(citation => citation.id === id) || null;
  }

  getCitationsForDocument(documentId: string): Citation[] {
    return this.citations.filter(citation => citation.documentId === documentId);
  }

  // Search and Filter
  searchResearchItems(query: string): ResearchItem[] {
    const searchTerms = query.toLowerCase().split(' ');
    return this.items.filter(item => {
      const searchText = `${item.title} ${item.content} ${item.source} ${item.tags.join(' ')} ${item.notes}`.toLowerCase();
      return searchTerms.every(term => searchText.includes(term));
    });
  }

  filterResearchItemsByTags(tags: string[]): ResearchItem[] {
    return this.items.filter(item =>
      tags.every(tag => item.tags.includes(tag))
    );
  }

  // Citation Formatting
  formatCitation(item: ResearchItem, format: Citation['format']): string {
    switch (format) {
      case 'APA':
        return this.formatAPA(item);
      case 'MLA':
        return this.formatMLA(item);
      case 'Chicago':
        return this.formatChicago(item);
      default:
        throw new Error('Unsupported citation format');
    }
  }

  private formatAPA(item: ResearchItem): string {
    // Basic APA format implementation
    const date = new Date(item.createdAt).getFullYear();
    return `${item.source}. (${date}). ${item.title}.${item.url ? ` Retrieved from ${item.url}` : ''}`;
  }

  private formatMLA(item: ResearchItem): string {
    // Basic MLA format implementation
    const date = new Date(item.createdAt).getFullYear();
    return `${item.source}. "${item.title}." ${date}.${item.url ? ` ${item.url}` : ''}`;
  }

  private formatChicago(item: ResearchItem): string {
    // Basic Chicago format implementation
    const date = new Date(item.createdAt).getFullYear();
    return `${item.source}. "${item.title}." ${date}.${item.url ? ` ${item.url}` : ''}`;
  }
}
