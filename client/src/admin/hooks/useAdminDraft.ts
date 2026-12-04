import { useCallback } from "react";
import type { PortfolioContent } from "../../types/content";
import { useContentApi } from "../../context/ContentContext";

export function useAdminDraft() {
  const api = useContentApi();
  const { draft, saveDraftLocalOnly } = api;

  const setDraft = useCallback(
    (next: PortfolioContent | ((prev: PortfolioContent) => PortfolioContent)) => {
      const resolved = typeof next === "function" ? next(draft) : next;
      saveDraftLocalOnly(resolved);
    },
    [draft, saveDraftLocalOnly]
  );

  return { ...api, draft, setDraft };
}