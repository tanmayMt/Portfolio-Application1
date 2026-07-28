import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { PortfolioContent } from "../types/content";
import {
  isAdminLoggedIn,
  loadContent,
  logoutAdmin,
  markAdminSession,
  resetContent,
  saveContent,
} from "../utils/contentStore";

type ContentContextValue = {
  content: PortfolioContent;
  ready: boolean;
  updateContent: (next: PortfolioContent) => void;
  restoreDefaults: () => void;
  loggedIn: boolean;
  completeLogin: () => void;
  logout: () => void;
};

const ContentContext = createContext<ContentContextValue | null>(null);

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<PortfolioContent>(() => loadContent());
  const [loggedIn, setLoggedIn] = useState(() => isAdminLoggedIn());
  const [ready] = useState(true);

  const updateContent = useCallback((next: PortfolioContent) => {
    saveContent(next);
    setContent(next);
  }, []);

  const restoreDefaults = useCallback(() => {
    setContent(resetContent());
  }, []);

  const completeLogin = useCallback(() => {
    markAdminSession();
    setLoggedIn(true);
  }, []);

  const logout = useCallback(() => {
    logoutAdmin();
    setLoggedIn(false);
  }, []);

  const value = useMemo(
    () => ({
      content,
      ready,
      updateContent,
      restoreDefaults,
      loggedIn,
      completeLogin,
      logout,
    }),
    [content, ready, updateContent, restoreDefaults, loggedIn, completeLogin, logout]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error("useContent must be used within ContentProvider");
  }
  return ctx;
}
