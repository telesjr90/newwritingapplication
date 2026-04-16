export interface FuzzingOptions {
  minLength?: number;
  maxLength?: number;
  allowNull?: boolean;
  allowUndefined?: boolean;
  allowEmpty?: boolean;
  includeSpecialChars?: boolean;
  includeEmoji?: boolean;
  includeMalicious?: boolean;
}

export class Fuzzer {
  private static readonly SPECIAL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?`~';
  private static readonly EMOJI = ['😀', '🤖', '💩', '👻', '🔥', '💯', '🎉', '✨'];
  private static readonly MALICIOUS_STRINGS = [
    '<script>alert("XSS")</script>',
    '../../etc/passwd',
    '"; DROP TABLE users; --',
    'undefined',
    'null',
    '[object Object]',
    'NaN',
    'Infinity',
    '-Infinity',
  ];

  static fuzzString(options: FuzzingOptions = {}): string | null | undefined {
    const {
      minLength = 0,
      maxLength = 100,
      allowNull = true,
      allowUndefined = true,
      allowEmpty = true,
      includeSpecialChars = true,
      includeEmoji = true,
      includeMalicious = true,
    } = options;

    if (allowNull && Math.random() < 0.1) return null;
    if (allowUndefined && Math.random() < 0.1) return undefined;
    if (allowEmpty && Math.random() < 0.1) return '';

    const length = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
    let result = '';

    // Add malicious string
    if (includeMalicious && Math.random() < 0.2) {
      return this.MALICIOUS_STRINGS[Math.floor(Math.random() * this.MALICIOUS_STRINGS.length)];
    }

    // Generate random string
    for (let i = 0; i < length; i++) {
      const charType = Math.random();
      if (charType < 0.6) {
        // Regular alphanumeric
        result += String.fromCharCode(
          Math.random() < 0.5
            ? Math.floor(Math.random() * 26) + 65 // Uppercase
            : Math.floor(Math.random() * 26) + 97 // Lowercase
        );
      } else if (charType < 0.8 && includeSpecialChars) {
        // Special characters
        result += this.SPECIAL_CHARS[Math.floor(Math.random() * this.SPECIAL_CHARS.length)];
      } else if (includeEmoji) {
        // Emoji
        result += this.EMOJI[Math.floor(Math.random() * this.EMOJI.length)];
      }
    }

    return result;
  }

  static fuzzNumber(min: number = Number.MIN_SAFE_INTEGER, max: number = Number.MAX_SAFE_INTEGER): number | null | undefined {
    const type = Math.random();
    
    if (type < 0.1) return null;
    if (type < 0.2) return undefined;
    if (type < 0.3) return NaN;
    if (type < 0.4) return Infinity;
    if (type < 0.5) return -Infinity;
    if (type < 0.6) return 0;
    if (type < 0.7) return Math.floor(Math.random() * (max - min + 1)) + min;
    if (type < 0.8) return Number.MAX_SAFE_INTEGER;
    if (type < 0.9) return Number.MIN_SAFE_INTEGER;
    
    return Math.random() * (max - min) + min;
  }

  static fuzzBoolean(): boolean | null | undefined {
    const type = Math.random();
    
    if (type < 0.1) return null;
    if (type < 0.2) return undefined;
    
    return Math.random() >= 0.5;
  }

  static fuzzArray<T>(generator: () => T, options: { minLength?: number; maxLength?: number } = {}): T[] | null | undefined {
    const { minLength = 0, maxLength = 10 } = options;
    const type = Math.random();
    
    if (type < 0.1) return null;
    if (type < 0.2) return undefined;
    if (type < 0.3) return [];
    
    const length = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
    return Array.from({ length }, generator);
  }

  static fuzzObject<T extends object>(template: T): Partial<T> | null | undefined {
    const type = Math.random();
    
    if (type < 0.1) return null;
    if (type < 0.2) return undefined;
    if (type < 0.3) return {};
    
    const result: Partial<T> = {};
    const keys = Object.keys(template) as Array<keyof T>;
    
    keys.forEach(key => {
      if (Math.random() < 0.7) { // 70% chance to include each field
        const value = template[key];
        if (typeof value === 'string') {
          result[key] = this.fuzzString() as any;
        } else if (typeof value === 'number') {
          result[key] = this.fuzzNumber() as any;
        } else if (typeof value === 'boolean') {
          result[key] = this.fuzzBoolean() as any;
        } else if (Array.isArray(value)) {
          result[key] = this.fuzzArray(() => value[0]) as any;
        } else if (typeof value === 'object') {
          result[key] = this.fuzzObject(value as object) as any;
        }
      }
    });
    
    return result;
  }
} 