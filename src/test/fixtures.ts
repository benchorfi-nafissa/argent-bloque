export function nullsToUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => nullsToUndefined(item)) as T;
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, nullsToUndefined(item)]),
    ) as T;
  }
  return (value === null ? undefined : value) as T;
}
