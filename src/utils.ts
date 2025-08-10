export function serialize(data: any): string {
  return JSON.stringify(data);
}

export function parse<T>(data: string | null): T | undefined {
  if (!data) return undefined;
  try {
    return JSON.parse(data);
  } catch {
    return undefined;
  }
}

export function pickFields<T>(obj: any, fields: (keyof T)[]): Partial<T> {
  return fields.reduce((acc, field) => {
    acc[field] = obj[field];
    return acc;
  }, {} as Partial<T>);
}
