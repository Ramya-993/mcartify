// src/services/storage/localStorage.ts

class LocalStorageService {
  private prefix = 'website_generator_';

  private getKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(this.getKey(key));
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error getting item ${key}:`, error);
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(this.getKey(key), JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting item ${key}:`, error);
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        console.warn('Storage quota exceeded. Clearing old data...');
        this.clearOldData();
      }
    }
  }

  remove(key: string): void {
    try {
      localStorage.removeItem(this.getKey(key));
    } catch (error) {
      console.error(`Error removing item ${key}:`, error);
    }
  }

  clear(): void {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }

  getAllKeys(): string[] {
    try {
      const keys = Object.keys(localStorage);
      return keys
        .filter(key => key.startsWith(this.prefix))
        .map(key => key.replace(this.prefix, ''));
    } catch (error) {
      console.error('Error getting keys:', error);
      return [];
    }
  }

  private clearOldData(): void {
    const keys = this.getAllKeys();
    const timestampedKeys = keys
      .filter(key => key.includes('_timestamp'))
      .sort();
    
    // Remove oldest 25% of timestamped data
    const removeCount = Math.ceil(timestampedKeys.length * 0.25);
    timestampedKeys.slice(0, removeCount).forEach(key => this.remove(key));
  }

  exists(key: string): boolean {
    return localStorage.getItem(this.getKey(key)) !== null;
  }

  getSize(): number {
    let total = 0;
    for (const key in localStorage) {
      if (key.startsWith(this.prefix)) {
        total += localStorage[key].length + key.length;
      }
    }
    return total;
  }
}

export const localStorageService = new LocalStorageService();
export default localStorageService;