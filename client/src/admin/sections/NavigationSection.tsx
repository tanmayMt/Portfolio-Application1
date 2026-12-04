import { IconGripVertical, IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { DEFAULT_NAVIGATION } from "../../types/content";
import { useAdminDraft } from "../hooks/useAdminDraft";
import { reorderList } from "../utils/reorder";

export default function NavigationSection() {
  const { draft, setDraft } = useAdminDraft();
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [newLabel, setNewLabel] = useState("");

  const addItem = () => {
    const label = newLabel.trim();
    if (!label || draft.navigation.includes(label)) return;
    setDraft({ ...draft, navigation: [...draft.navigation, label] });
    setNewLabel("");
  };

  const resetNav = () => {
    setDraft({ ...draft, navigation: [...DEFAULT_NAVIGATION] });
  };

  return (
    <div className="max-w-lg space-y-4">
      <p className="text-sm text-[var(--admin-muted)]">
        Labels must match section <code className="text-white">id</code> attributes on the public page (e.g. Projects,
        Contact).
      </p>
      <ul className="admin-card divide-y divide-[var(--admin-border)]">
        {draft.navigation.map((label, index) => (
          <li
            key={`${label}-${index}`}
            className="flex items-center gap-2 px-4 py-3"
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex === null) return;
              setDraft({ ...draft, navigation: reorderList(draft.navigation, dragIndex, index) });
              setDragIndex(null);
            }}
          >
            <IconGripVertical size={16} className="text-[var(--admin-muted)] cursor-grab" />
            <input
              className="admin-input flex-1"
              value={label}
              onChange={(e) => {
                const navigation = [...draft.navigation];
                navigation[index] = e.target.value;
                setDraft({ ...draft, navigation });
              }}
            />
            <button
              type="button"
              className="text-red-400 text-sm"
              onClick={() =>
                setDraft({ ...draft, navigation: draft.navigation.filter((_, i) => i !== index) })
              }
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <input
          className="admin-input"
          placeholder="New nav label"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
        />
        <button type="button" className="admin-btn-primary flex items-center gap-1" onClick={addItem}>
          <IconPlus size={16} /> Add
        </button>
      </div>
      <button type="button" className="admin-btn-ghost text-sm" onClick={resetNav}>
        Reset to default order
      </button>
    </div>
  );
}