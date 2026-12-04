import defaultContent, { migrateLegacySkillsToTechnologies } from "../data/defaultContent";
import type { PortfolioContent } from "../types/content";
import { DEFAULT_NAVIGATION } from "../types/content";
import { newItemId } from "./ids";

const CONTENT_KEY = "portfolio_content_v2";
const DRAFT_KEY = "portfolio_content_draft_v1";
const AUTH_KEY = "portfolio_admin_auth_v1";
const TOKEN_KEY = "portfolio_admin_token_v1";

type LegacyContent = Partial<PortfolioContent> & {
  skills?: { title: string; skills: string[] }[];
};

function assignListIds<T extends { id?: string }>(items: T[]): T[] {
  return items.map((item) => (item.id ? item : { ...item, id: newItemId() }));
}

export function normalizeContent(parsed: LegacyContent): PortfolioContent {
  const base = structuredClone(defaultContent);
  const merged: LegacyContent = { ...base, ...parsed };

  if (!merged.technologies?.length && merged.skills?.length) {
    merged.technologies = migrateLegacySkillsToTechnologies(merged.skills);
  }

  if (!merged.technologies?.length) {
    merged.technologies = base.technologies;
  }

  if (!merged.navigation?.length) {
    merged.navigation = [...DEFAULT_NAVIGATION];
  }

  delete merged.skills;

  const normalized: PortfolioContent = {
    ...base,
    ...merged,
    navigation: merged.navigation || [...DEFAULT_NAVIGATION],
    technologies: merged.technologies || base.technologies,
    projects: assignListIds(merged.projects || base.projects),
    experience: assignListIds(merged.experience || base.experience),
    education: assignListIds(merged.education || base.education),
    socialLinks: assignListIds(merged.socialLinks || base.socialLinks),
  };

  return normalized;
}

/** @deprecated Public site loads from API; kept for migration */
export function loadContent(): PortfolioContent {
  try {
    let raw = localStorage.getItem(CONTENT_KEY);
    if (!raw) raw = localStorage.getItem("portfolio_content_v1");
    if (!raw) return structuredClone(defaultContent);
    const normalized = normalizeContent(JSON.parse(raw) as LegacyContent);
    localStorage.setItem(CONTENT_KEY, JSON.stringify(normalized));
    return normalized;
  } catch {
    return structuredClone(defaultContent);
  }
}

export function saveContent(content: PortfolioContent): void {
  localStorage.setItem(CONTENT_KEY, JSON.stringify(content));
}

export function loadDraftLocal(): PortfolioContent | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return normalizeContent(JSON.parse(raw) as LegacyContent);
  } catch {
    return null;
  }
}

export function saveDraftLocal(content: PortfolioContent): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(content));
}

export function clearDraftLocal(): void {
  localStorage.removeItem(DRAFT_KEY);
}

export function resetContent(): PortfolioContent {
  const fresh = structuredClone(defaultContent);
  localStorage.setItem(CONTENT_KEY, JSON.stringify(fresh));
  clearDraftLocal();
  return fresh;
}

export function setAdminToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(AUTH_KEY, "1");
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function markAdminSession(): void {
  sessionStorage.setItem(AUTH_KEY, "1");
}

export function logoutAdmin(): void {
  sessionStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export function isAdminLoggedIn(): boolean {
  return Boolean(sessionStorage.getItem(TOKEN_KEY)) && sessionStorage.getItem(AUTH_KEY) === "1";
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}