export type StorageType = "local" | "session";

export interface StoreSQLContract<T = any> {
  create<K extends keyof T>(key: K, data: T[K]): this;
  insert<K extends keyof T>(key: K, data: StorageDataType<T, K>): void;
  select<K extends keyof T>(
    key: K,
    fields?: StorageFieldsType<T, K>,
    where?: StorageWhereType<T, K>
  ): StorageSelectResultType<T, K>;
  update<K extends keyof T>(key: K, data: StorageUpdateDataType<T, K>): void;
  remove(key: string | string[]): void;
  clearAll(): void;
  list(): string[];
}

export type StorageFieldsType<T, K extends keyof T> = T[K] extends Array<
  infer U
>
  ? (keyof U)[]
  : (keyof T[K])[];

export type StorageDataType<T, K extends keyof T> = T[K] extends Array<infer U>
  ? Partial<U> | U[]
  : Partial<T[K]>;

export type StorageWhereType<T, K extends keyof T> = T[K] extends Array<infer U>
  ? Partial<U> | ((item: U) => boolean)
  : Partial<T[K]> | ((item: T[K]) => boolean);

export type StorageSelectResultType<T, K extends keyof T> =
  | T[K]
  | (T[K] extends Array<infer U> ? Partial<U>[] : Partial<T[K]>)
  | undefined;

export type StorageUpdateDataType<T, K extends keyof T> = T[K] extends Array<
  infer U
>
  ? U[]
  : Partial<T[K]>;

export type StorageUpdateDataQueryBuilderType<T, K extends keyof T> =  T[K] extends Array<infer U> ? Partial<U> : Partial<T[K]>

export type StorageSaveType<T, K extends keyof T> = T[K] extends Array<infer U>
  ? U | U[]
  : T[K];

export type StoresCollectionData<T> = {
  [K in keyof T]: T[K] extends Array<infer U> ? U : T[K];
};

export type StoresCollectionDataByKey<
  T,
  K extends keyof T
> = T[K] extends Array<infer U> ? U : T[K];

export type StoresCollectionByKey<T, K extends keyof T> = T[K];

export enum StorageFromErrorEnum {
  DELETING = "deleting",
  EXECUTING = "executing",
  SAVING = "saving",
  UPDATING = "updating",
}
