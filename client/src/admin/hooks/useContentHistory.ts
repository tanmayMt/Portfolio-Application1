import { useCallback, useRef, useState } from "react";
import type { PortfolioContent } from "../../types/content";

const MAX = 40;

export function useDraftHistory(
  draft: PortfolioContent,
  setDraft: (next: PortfolioContent) => void
) {
  const pastRef = useRef<PortfolioContent[]>([]);
  const futureRef = useRef<PortfolioContent[]>([]);
  const [, bump] = useState(0);

  const setWithHistory = useCallback(
    (next: PortfolioContent) => {
      pastRef.current.push(structuredClone(draft));
      if (pastRef.current.length > MAX) pastRef.current.shift();
      futureRef.current = [];
      setDraft(next);
      bump((v) => v + 1);
    },
    [draft, setDraft]
  );

  const undo = useCallback(() => {
    const prev = pastRef.current.pop();
    if (!prev) return;
    futureRef.current.push(structuredClone(draft));
    setDraft(prev);
    bump((v) => v + 1);
  }, [draft, setDraft]);

  const redo = useCallback(() => {
    const next = futureRef.current.pop();
    if (!next) return;
    pastRef.current.push(structuredClone(draft));
    setDraft(next);
    bump((v) => v + 1);
  }, [draft, setDraft]);

  return {
    setWithHistory,
    undo,
    redo,
    canUndo: pastRef.current.length > 0,
    canRedo: futureRef.current.length > 0,
  };
}