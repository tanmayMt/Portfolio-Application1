import defaultContent, { migrateLegacySkillsToTechnologies } from "../data/defaultContent";
import type { PortfolioContent } from "../types/content";

const CONTENT_KEY = "portfolio_content_v2";
const AUTH_KEY = "portfolio_admin_auth_v1";

const DEFAULT_PASSWORD = process.env.REACT_APP_ADMIN_PASSWORD || "admin123";

type LegacyContent = Partial<PortfolioContent> & {
  skills?: { title: string; skills: string[] }[];
};

function normalizeContent(parsed: LegacyContent): PortfolioContent {
  const base = structuredClone(defaultContent);
  const merged: LegacyContent = { ...base, ...parsed };

  if (!merged.technologies?.length && merged.skills?.length) {
    merged.technologies = migrateLegacySkillsToTechnologies(merged.skills);
  }

  if (!merged.technologies?.length) {
    merged.technologies = base.technologies;
  }

  delete merged.skills;

  return {
    ...base,
    ...merged,
    technologies: merged.technologies || base.technologies,
  } as PortfolioContent;
}

export function loadContent(): PortfolioContent {
  try {
    let raw = localStorage.getItem(CONTENT_KEY);
    if (!raw) {
      raw = localStorage.getItem("portfolio_content_v1");
    }
    if (!raw) {
      const fresh = structuredClone(defaultContent);
      localStorage.setItem(CONTENT_KEY, JSON.stringify(fresh));
      return fresh;
    }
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

export function resetContent(): PortfolioContent {
  const fresh = structuredClone(defaultContent);
  localStorage.setItem(CONTENT_KEY, JSON.stringify(fresh));
  return fresh;
}

export function markAdminSession(): void {
  sessionStorage.setItem(AUTH_KEY, "1");
}

/** @deprecated Use OTP login via server; kept for internal session marking */
export function loginAdmin(password: string): boolean {
  if (password === DEFAULT_PASSWORD) {
    markAdminSession();
    return true;
  }
  return false;
}

export function logoutAdmin(): void {
  sessionStorage.removeItem(AUTH_KEY);
}

export function isAdminLoggedIn(): boolean {
  return sessionStorage.getItem(AUTH_KEY) === "1";
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
