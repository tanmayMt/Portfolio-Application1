import { useState, useRef, useEffect } from "react";
import { IconDots } from "@tabler/icons-react";

export type MenuAction = {
  label: string;
  danger?: boolean;
  onClick: () => void;
};

export default function ActionMenu({ actions }: { actions: MenuAction[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="p-1.5 rounded hover:bg-[var(--admin-surface)] text-[var(--admin-muted)]"
        onClick={() => setOpen((v) => !v)}
        aria-label="Actions"
      >
        <IconDots size={18} />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 z-20 min-w-[140px] admin-card py-1 shadow-lg">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              className={`w-full text-left px-3 py-2 text-sm hover:bg-[#0f172a] ${
                action.danger ? "text-red-400" : ""
              }`}
              onClick={() => {
                setOpen(false);
                action.onClick();
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}