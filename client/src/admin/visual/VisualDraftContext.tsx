import React, { createContext, useContext } from "react";
import type { PortfolioContent } from "../../types/content";

type VisualDraftValue = {
  draft: PortfolioContent;
  setWithHistory: (next: PortfolioContent) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

const VisualDraftContext = createContext<VisualDraftValue | null>(null);

export function VisualDraftProvider({
  value,
  children,
}: {
  value: VisualDraftValue;
  children: React.ReactNode;
}) {
  return <VisualDraftContext.Provider value={value}>{children}</VisualDraftContext.Provider>;
}

export function useVisualDraft() {
  const ctx = useContext(VisualDraftContext);
  if (!ctx) {
    throw new Error("useVisualDraft must be used inside VisualDraftProvider");
  }
  return ctx;
}

export function useVisualDraftOptional() {
  return useContext(VisualDraftContext);
}
