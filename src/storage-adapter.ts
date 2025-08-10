import type { StorageType } from "./storage-type";

export class StorageAdapter {
  private storage: Storage;

  constructor(type: StorageType) {
    this.storage =
      type === "local" ? window.localStorage : window.sessionStorage;
  }

  getItem(key: string): string | null {
    return this.storage.getItem(key);
  }

  setItem(key: string, value: string): void {
    this.storage.setItem(key, value);
  }

  removeItem(key: string): void {
    this.storage.removeItem(key);
  }

  keys(prefix: string): string[] {
    return Object.keys(this.storage).filter((k) => k.startsWith(prefix));
  }
}
