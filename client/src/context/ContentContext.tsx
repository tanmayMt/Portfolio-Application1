import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { PortfolioContent } from "../types/content";
import { fetchPublishedContent, publishContent, resetPublishedContent } from "../api/contentApi";
import { logoutAdminApi } from "../api/adminAuth";
import defaultContent from "../data/defaultContent";
import {
  clearDraftLocal,
  isAdminLoggedIn,
  loadDraftLocal,
  markAdminSession,
  normalizeContent,
  saveDraftLocal,
  setAdminToken,
} from "../utils/contentStore";

type ContentContextValue = {
  published: PortfolioContent;
  draft: PortfolioContent;
  hasDraft: boolean;
  ready: boolean;
  loggedIn: boolean;
  saveDraftLocalOnly: (next: PortfolioContent) => void;
  publishDraft: () => Promise<void>;
  discardDraft: () => void;
  restoreDefaults: () => Promise<void>;
  completeLogin: (token?: string) => void;
  logout: () => Promise<void>;
};

const ContentApiContext = createContext<ContentContextValue | null>(null);
const DisplayContentContext = createContext<PortfolioContent | null>(null);

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [published, setPublished] = useState<PortfolioContent>(() => structuredClone(defaultContent));
  const [draft, setDraft] = useState<PortfolioContent>(() => loadDraftLocal() ?? structuredClone(defaultContent));
  const [hasDraft, setHasDraft] = useState(() => loadDraftLocal() !== null);
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(() => isAdminLoggedIn());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const remote = await fetchPublishedContent();
        if (cancelled) return;
        const normalized = normalizeContent(remote);
        setPublished(normalized);
        const existingDraft = loadDraftLocal();
        if (!existingDraft) {
          setDraft(normalized);
        }
      } catch {
        if (!cancelled) {
          const fallback = normalizeContent(defaultContent);
          setPublished(fallback);
          if (!loadDraftLocal()) setDraft(fallback);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveDraftLocalOnly = useCallback((next: PortfolioContent) => {
    const normalized = normalizeContent(next);
    saveDraftLocal(normalized);
    setDraft(normalized);
    setHasDraft(true);
  }, []);

  const publishDraft = useCallback(async () => {
    const normalized = normalizeContent(draft);
    const next = await publishContent(normalized);
    const merged = normalizeContent(next);
    setPublished(merged);
    setDraft(merged);
    clearDraftLocal();
    setHasDraft(false);
  }, [draft]);

  const discardDraft = useCallback(() => {
    clearDraftLocal();
    setDraft(structuredClone(published));
    setHasDraft(false);
  }, [published]);

  const restoreDefaults = useCallback(async () => {
    const next = await resetPublishedContent();
    const merged = normalizeContent(next);
    setPublished(merged);
    setDraft(merged);
    clearDraftLocal();
    setHasDraft(false);
  }, []);

  const completeLogin = useCallback((token?: string) => {
    if (token) setAdminToken(token);
    else markAdminSession();
    setLoggedIn(true);
  }, []);

  const logout = useCallback(async () => {
    await logoutAdminApi();
    setLoggedIn(false);
  }, []);

  const apiValue = useMemo(
    () => ({
      published,
      draft,
      hasDraft,
      ready,
      loggedIn,
      saveDraftLocalOnly,
      publishDraft,
      discardDraft,
      restoreDefaults,
      completeLogin,
      logout,
    }),
    [
      published,
      draft,
      hasDraft,
      ready,
      loggedIn,
      saveDraftLocalOnly,
      publishDraft,
      discardDraft,
      restoreDefaults,
      completeLogin,
      logout,
    ]
  );

  return (
    <ContentApiContext.Provider value={apiValue}>
      <DisplayContentContext.Provider value={published}>{children}</DisplayContentContext.Provider>
    </ContentApiContext.Provider>
  );
}

export function ContentOverrideProvider({
  content,
  children,
}: {
  content: PortfolioContent;
  children: React.ReactNode;
}) {
  return (
    <DisplayContentContext.Provider value={content}>{children}</DisplayContentContext.Provider>
  );
}

export function useContentApi() {
  const ctx = useContext(ContentApiContext);
  if (!ctx) throw new Error("useContentApi must be used within ContentProvider");
  return ctx;
}

export function useContent() {
  const display = useContext(DisplayContentContext);
  const api = useContentApi();
  return display ?? api.published;
}