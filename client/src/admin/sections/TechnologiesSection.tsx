import { useMemo, useState } from "react";
import { IconGripVertical, IconPlus, IconSearch } from "@tabler/icons-react";
import { newTechnologyId } from "../../utils/technologies";
import { resolveSkillLogo, SKILL_ICON_OPTIONS } from "../../utils/skillIcons";
import ActionMenu from "../components/ActionMenu";
import ConfirmModal from "../components/ConfirmModal";
import ImageDropzone from "../components/ImageDropzone";
import SideDrawer from "../components/SideDrawer";
import { useAdminDraft } from "../hooks/useAdminDraft";
import { reorderList } from "../utils/reorder";
import type { TechnologyItem } from "../../types/content";

export default function TechnologiesSection() {
  const { draft, setDraft } = useAdminDraft();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [editing, setEditing] = useState<TechnologyItem | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(draft.technologies.map((t) => t.category))).sort(),
    [draft.technologies]
  );

  const sorted = useMemo(
    () => [...draft.technologies].sort((a, b) => a.displayOrder - b.displayOrder),
    [draft.technologies]
  );

  const filtered = sorted.filter((t) => {
    if (category !== "all" && t.category !== category) return false;
    if (!query.trim()) return true;
    return t.name.toLowerCase().includes(query.toLowerCase());
  });

  const persistEdit = () => {
    if (!editing) return;
    setDraft({
      ...draft,
      technologies: draft.technologies.map((t) => (t.id === editing.id ? editing : t)),
    });
    setEditing(null);
  };

  const addTech = () => {
    const tech: TechnologyItem = {
      id: newTechnologyId(),
      name: "New technology",
      logo: "",
      category: "Tools",
      displayOrder: draft.technologies.reduce((max, t) => Math.max(max, t.displayOrder), 0) + 1,
      active: true,
      link: "",
    };
    setDraft({ ...draft, technologies: [...draft.technologies, tech] });
    setEditing(tech);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="admin-input flex items-center gap-2 pl-2 flex-1 min-w-[180px]">
          <IconSearch size={16} />
          <input
            className="flex-1 bg-transparent border-0 outline-none text-sm"
            placeholder="Search…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select className="admin-input w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button type="button" className="admin-btn-primary flex items-center gap-1" onClick={addTech}>
          <IconPlus size={16} /> Add
        </button>
      </div>

      <div className="admin-card overflow-x-auto admin-table">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr>
              <th />
              <th>Name</th>
              <th>Category</th>
              <th>Active</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((tech) => {
              const index = sorted.findIndex((t) => t.id === tech.id);
              return (
                <tr
                  key={tech.id}
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex === null) return;
                    const reordered = reorderList(sorted, dragIndex, index);
                    const technologies = reordered.map((t, i) => ({ ...t, displayOrder: i + 1 }));
                    setDraft({ ...draft, technologies });
                    setDragIndex(null);
                  }}
                >
                  <td>
                    <IconGripVertical size={16} className="text-[var(--admin-muted)]" />
                  </td>
                  <td>
                    <button type="button" onClick={() => setEditing(tech)} className="hover:text-[var(--admin-accent)]">
                      {tech.name}
                    </button>
                  </td>
                  <td>{tech.category}</td>
                  <td>
                    <button
                      type="button"
                      className="text-xs admin-btn-ghost py-1"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          technologies: draft.technologies.map((t) =>
                            t.id === tech.id ? { ...t, active: !t.active } : t
                          ),
                        })
                      }
                    >
                      {tech.active ? "Active" : "Off"}
                    </button>
                  </td>
                  <td>
                    <ActionMenu
                      actions={[
                        { label: "Edit", onClick: () => setEditing(tech) },
                        {
                          label: "Delete",
                          danger: true,
                          onClick: () => setDeleteId(tech.id),
                        },
                      ]}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <SideDrawer open={Boolean(editing)} title="Technology" onClose={() => setEditing(null)} footer={
        <button type="button" className="admin-btn-primary w-full" onClick={persistEdit}>
          Apply
        </button>
      }>
        {editing && (
          <>
            <input
              className="admin-input"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            />
            <input
              className="admin-input"
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
            />
            <input
              className="admin-input"
              value={editing.link || ""}
              placeholder="Link URL"
              onChange={(e) => setEditing({ ...editing, link: e.target.value })}
            />
            <label className="flex gap-2 text-sm items-center">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
              />
              Active on site
            </label>
            <label className="text-xs text-[var(--admin-muted)]">Icon key</label>
            <select
              className="admin-input"
              value={editing.logo}
              onChange={(e) => setEditing({ ...editing, logo: e.target.value })}
            >
              <option value="">Custom / upload</option>
              {SKILL_ICON_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ImageDropzone
              previewSrc={editing.logo?.startsWith("data:") ? editing.logo : resolveSkillLogo(editing.logo)}
              onPick={(dataUrl) => setEditing({ ...editing, logo: dataUrl })}
            />
          </>
        )}
      </SideDrawer>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete technology?"
        message="This removes the technology from your draft. Publish to apply on the live site."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          setDraft({
            ...draft,
            technologies: draft.technologies.filter((t) => t.id !== deleteId),
          });
          setDeleteId(null);
        }}
      />
    </div>
  );
}