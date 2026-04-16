import { v4 as uuidv4 } from 'uuid';

export interface FactoryOptions {
  count?: number;
  overrides?: Record<string, any>;
  seed?: number;
}

export abstract class TestDataFactory<T> {
  protected abstract defaultData(): T;

  create(options: FactoryOptions = {}): T {
    const { overrides = {} } = options;
    const base = this.defaultData();
    return { ...base, ...overrides };
  }

  createMany(options: FactoryOptions = {}): T[] {
    const { count = 1 } = options;
    return Array.from({ length: count }, () => this.create(options));
  }

  protected generateId(): string {
    return uuidv4();
  }

  protected randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  protected randomElement<E>(array: E[]): E {
    return array[Math.floor(Math.random() * array.length)];
  }

  protected randomBoolean(): boolean {
    return Math.random() >= 0.5;
  }

  protected randomDate(start: Date, end: Date): Date {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  }

  protected randomString(length: number = 10): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }
} 