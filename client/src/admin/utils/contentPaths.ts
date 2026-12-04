import type { PortfolioContent } from "../../types/content";

export type PathRoot =
  | "info"
  | "projects"
  | "technologies"
  | "experience"
  | "education"
  | "socialLinks"
  | "navigation"
  | "slugs";

export function parsePath(path: string): { root: string; index?: number; field?: string } {
  const parts = path.split(".");
  const root = parts[0] || "";
  if (parts.length === 1) return { root };
  const second = parts[1];
  if (/^\d+$/.test(second)) {
    return { root, index: Number(second), field: parts[2] };
  }
  return { root, field: second };
}

export function getPathValue(content: PortfolioContent, path: string): unknown {
  const { root, index, field } = parsePath(path);
  if (root === "info") {
    const info = content.info as Record<string, unknown>;
    return field ? info[field] : content.info;
  }
  if (root === "navigation" || root === "slugs") {
    const list = content[root] as string[];
    if (index === undefined) return list;
    return field ? undefined : list[index];
  }
  const collection = (content as Record<string, unknown>)[root];
  if (!Array.isArray(collection) || index === undefined) return collection;
  const item = collection[index] as Record<string, unknown> | undefined;
  if (!item) return undefined;
  return field ? item[field] : item;
}

export function setPathValue(
  content: PortfolioContent,
  path: string,
  value: unknown
): PortfolioContent {
  const { root, index, field } = parsePath(path);
  const next = structuredClone(content);

  if (root === "info") {
    if (!field) return next;
    (next.info as Record<string, unknown>)[field] = value;
    return next;
  }

  if (root === "navigation" || root === "slugs") {
    const list = next[root] as string[];
    if (index === undefined) {
      next[root] = value as string[];
      return next;
    }
    list[index] = String(value ?? "");
    return next;
  }

  const collection = (next as Record<string, unknown>)[root];
  if (!Array.isArray(collection) || index === undefined) return next;
  if (!field) {
    collection[index] = value;
    return next;
  }
  const item = collection[index] as Record<string, unknown>;
  if (!item) return next;
  item[field] = value;
  return next;
}

export function collectionKeyFromPath(path: string): PathRoot | null {
  const { root } = parsePath(path);
  if (
    root === "projects" ||
    root === "technologies" ||
    root === "experience" ||
    root === "education" ||
    root === "socialLinks" ||
    root === "navigation" ||
    root === "info" ||
    root === "slugs"
  ) {
    return root;
  }
  return null;
}

export function itemPath(root: string, index: number, field?: string): string {
  return field ? `${root}.${index}.${field}` : `${root}.${index}`;
}
