import { ensureId, ensureIds } from "./id-generator.js";
import { StorageAdapter } from "./storage-adapter.js";
import type {
  StorageDataType,
  StorageFieldsType,
  StorageSelectResultType,
  StorageType,
  StorageUpdateDataType,
  StorageWhereType,
  StoreSQLContract,
} from "./storage-type.js";
import { parse, pickFields, serialize } from "./utils.js";

export class StoreSQL<T = any> implements StoreSQLContract<T> {
  private readonly adapter: StorageAdapter;

  constructor(
    private readonly prefix: string,
    readonly type: StorageType = "local",
    private readonly autoGenerateId: boolean = false
  ) {
    this.prefix = prefix;
    this.adapter = new StorageAdapter(type);
    this.autoGenerateId = autoGenerateId;
  }

  private setPrefix(key: string): string {
    return `${this.prefix}${key}`;
  }

  create<K extends keyof T>(key: K, data: T[K]): this {
    if (!this.adapter.getItem(this.setPrefix(key.toString()))) {
      let dataWithIds = data;

      if (this.autoGenerateId) {
        if (Array.isArray(data)) {
          dataWithIds = ensureIds(data as any[]) as T[K];
        } else if (data && typeof data === "object") {
          dataWithIds = ensureId(data as any) as T[K];
        }
      }

      this.adapter.setItem(
        this.setPrefix(key.toString()),
        serialize(dataWithIds)
      );
    }
    return this;
  }

  insert<K extends keyof T>(key: K, data: StorageDataType<T, K>): void {
    const existing = this.select(key);
    if (existing) {
      let merged;
      if (Array.isArray(existing)) {
        if (Array.isArray(data)) {
          const dataWithIds = this.autoGenerateId
            ? ensureIds(data as any[])
            : data;
          merged = [...existing, ...dataWithIds];
        } else {
          const dataWithId = this.autoGenerateId ? ensureId(data as any) : data;
          merged = [...existing, dataWithId];
        }
      } else {
        merged = { ...existing, ...data };
      }
      this.adapter.setItem(this.setPrefix(key.toString()), serialize(merged));
    }
  }

  select<K extends keyof T>(
    key: K,
    fields?: StorageFieldsType<T, K>,
    where?: StorageWhereType<T, K>
  ): StorageSelectResultType<T, K> {
    let data = parse<T[K]>(
      this.adapter.getItem(this.setPrefix(key.toString()))
    );
    if (!data) return undefined;
    if (where && Array.isArray(data)) {
      let filtered: any[];
      if (typeof where === "function") {
        filtered = data.filter(where as any);
      } else {
        filtered = data.filter((item: any) =>
          Object.entries(where).every(
            ([k, v]: [string, any]) => item[k as keyof any] === v
          )
        );
      }
      data = filtered as any;
    }
    if (fields && Array.isArray(data)) {
      return data.map((item) => pickFields<any>(item, fields as any)) as any;
    } else if (fields) {
      return pickFields<any>(data, fields as any) as any;
    }
    return data;
  }

  update<K extends keyof T>(key: K, data: StorageUpdateDataType<T, K>): void {
    const existing = this.select(key) as T[K];
    if (!existing) return;
    if (Array.isArray(existing)) {
      this.adapter.setItem(this.setPrefix(key.toString()), serialize(data));
    } else {
      const updated = { ...existing, ...data };
      this.adapter.setItem(this.setPrefix(key.toString()), serialize(updated));
    }
  }

  remove(key: string | string[]): void {
    if (Array.isArray(key)) {
      key.forEach((k) => this.adapter.removeItem(this.setPrefix(k)));
    } else {
      this.adapter.removeItem(this.setPrefix(key));
    }
  }

  clearAll(): void {
    this.list().forEach((k) => this.adapter.removeItem(this.setPrefix(k)));
  }

  list(): string[] {
    return this.adapter
      .keys(this.prefix)
      .map((k) => k.replace(this.prefix, ""));
  }
}
