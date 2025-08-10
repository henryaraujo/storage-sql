import { StoreSQL } from "./store-sql";
import { ensureId, ensureIds } from "./id-generator";
import {
  StorageFromErrorEnum,
  type StorageFieldsType,
  type StorageSaveType,
  type StorageSelectResultType,
  type StorageUpdateDataQueryBuilderType,
  type StorageUpdateDataType,
  type StorageWhereType,
} from "./storage-type";
import { StorageFromError } from "./storage-error";

export class QueryBuilder<T = any, K extends keyof T = keyof T> {
  private store: StoreSQL<T>;
  private key?: K;
  private fields?: StorageFieldsType<T, K>;
  private whereClause?: StorageWhereType<T, K>;

  constructor(store: StoreSQL<T>) {
    this.store = store;
  }

  from<K extends keyof T>(key: K): QueryBuilder<T, K> {
    const newBuilder = new QueryBuilder<T, K>(this.store);
    newBuilder.key = key;
    return newBuilder;
  }

  select(fields: StorageFieldsType<T, K>): this {
    this.fields = fields;
    return this;
  }

  where(where: StorageWhereType<T, K>): this {
    this.whereClause = where;
    return this;
  }

  exec(): StorageSelectResultType<T, K> {
    if (!this.key) throw new StorageFromError(StorageFromErrorEnum.EXECUTING);
    return this.store.select(
      this.key,
      this.fields as any,
      this.whereClause as any
    );
  }

  delete(): void {
    if (!this.key) throw new StorageFromError(StorageFromErrorEnum.DELETING);
    const data = this.store.select(
      this.key,
      undefined,
      this.whereClause as any
    );
    if (Array.isArray(data)) {
      const all = this.store.select(this.key) as T[K];
      if (Array.isArray(all)) {
        const toRemove = new Set(data.map((item) => JSON.stringify(item)));
        const filtered = all.filter(
          (item) => !toRemove.has(JSON.stringify(item))
        );
        this.store.update(this.key, filtered as any);
      }
    } else if (data) {
      this.store.remove(this.key.toString());
    }
  }

  update(data: StorageUpdateDataQueryBuilderType<T, K>): void {
    if (!this.key) throw new StorageFromError(StorageFromErrorEnum.UPDATING);
    const items = this.store.select(
      this.key,
      undefined,
      this.whereClause as any
    );
    if (Array.isArray(items)) {
      const all = this.store.select(this.key) as T[K];
      if (Array.isArray(all)) {
        const updated = all.map((item) => {
          if (
            items.some(
              (match) => JSON.stringify(match) === JSON.stringify(item)
            )
          ) {
            return { ...item, ...data };
          }
          return item;
        });
        this.store.update(this.key, updated as any);
      }
    } else if (items) {
      this.store.update(this.key, { ...items, ...data } as any);
    }
  }

  save(data: StorageSaveType<T, K>): void {
    if (!this.key) throw new StorageFromError(StorageFromErrorEnum.SAVING);

    let dataWithIds: any = data;
    if ((this.store as any).autoGenerateId) {
      if (Array.isArray(data)) {
        dataWithIds = ensureIds(data as any[]);
      } else if (data && typeof data === "object") {
        dataWithIds = ensureId(data as any);
      }
    }

    if (!this.store.select(this.key)) {
      this.store.create(this.key, dataWithIds as T[K]);
    } else {
      this.store.insert(this.key, dataWithIds as any);
    }
  }
}
