export function csv(value: string[]): string {
  return value.join(", ");
}

export function fromCsv(value: string): string[] {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}