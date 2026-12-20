export class Storage {
  private snapshot: string | null;

  constructor(private readonly key: string) {
    this.snapshot = localStorage.getItem(key);
  }

  isCurrent() {
    return localStorage.getItem(this.key) === this.snapshot;
  }

  set<T>(value: T) {
    const serialized = JSON.stringify(value);
    localStorage.setItem(this.key, serialized);
    this.snapshot = serialized;
  }

  get<T>() {
    const value = this.snapshot;
    if (!value) {
      return null;
    }
    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }
}
