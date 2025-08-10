export function storeSqlId(): string {
  const timestamp = Date.now().toString(16).padStart(8, "0");
  const randomPart = Math.floor(Math.random() * 0xffffffff)
    .toString(16)
    .padStart(8, "0");
  return (timestamp + randomPart).slice(0, 16);
}

export function hasId(record: any): record is { id: string } {
  return record && typeof record === "object" && typeof record.id === "string";
}

export function ensureId<T extends Record<string, any>>(
  record: T
): T & { id: string } {
  if (hasId(record)) {
    return record;
  }
  return { ...record, id: storeSqlId() };
}

export function ensureIds<T extends Record<string, any>>(
  records: T[]
): (T & { id: string })[] {
  return records.map((record) => ensureId(record));
}
