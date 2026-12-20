export class Storage {
  constructor(key) {
    this.key = key;
    this.snapshot = localStorage.getItem(key);
  }
  snapshot;
  isCurrent() {
    return localStorage.getItem(this.key) === this.snapshot;
  }
  set(value) {
    const serialized = JSON.stringify(value);
    localStorage.setItem(this.key, serialized);
    this.snapshot = serialized;
  }
  get() {
    const value = this.snapshot;
    if (!value) {
      return null;
    }
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
}
