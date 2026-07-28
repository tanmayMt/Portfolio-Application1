import type { TechnologyItem } from "../types/content";

export function groupTechnologiesByCategory(technologies: TechnologyItem[]) {
  const active = technologies
    .filter((t) => t.active)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const categoryOrder = new Map<string, number>();
  active.forEach((t) => {
    if (!categoryOrder.has(t.category)) {
      categoryOrder.set(t.category, t.displayOrder);
    }
  });

  const categories = Array.from(new Set(active.map((t) => t.category))).sort(
    (a, b) => (categoryOrder.get(a) ?? 0) - (categoryOrder.get(b) ?? 0)
  );

  return categories.map((title) => ({
    title,
    technologies: active.filter((t) => t.category === title),
  }));
}

export function newTechnologyId(): string {
  return `tech_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
