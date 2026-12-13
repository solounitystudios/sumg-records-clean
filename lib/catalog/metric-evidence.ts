export type CountRead = { count?: number | null; error?: unknown };
export function exactCount(result: CountRead | null): number | null {
  if (!result || result.error || typeof result.count !== "number" || !Number.isSafeInteger(result.count) || result.count < 0) return null;
  return result.count;
}
export function showCount(value: number | null): string {
  return value === null ? "Unavailable" : value.toLocaleString("en-US");
}
