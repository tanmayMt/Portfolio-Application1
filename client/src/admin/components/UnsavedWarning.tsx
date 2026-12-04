import { useEffect } from "react";

export default function UnsavedWarning({ active }: { active: boolean }) {
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!active) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [active]);

  return null;
}