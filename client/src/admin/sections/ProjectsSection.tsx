import { useMemo, useState } from "react";
import { IconGripVertical, IconPlus, IconSearch } from "@tabler/icons-react";
import type { ProjectItem } from "../../types/content";
import { newItemId } from "../../utils/ids";
import { resolveMedia } from "../../utils/media";
import ActionMenu from "../components/ActionMenu";
import ConfirmModal from "../components/ConfirmModal";
import ImageDropzone from "../components/ImageDropzone";
import SideDrawer from "../components/SideDrawer";
import { useAdminDraft } from "../hooks/useAdminDraft";
import { csv, fromCsv } from "../utils/formHelpers";
import { reorderList } from "../utils/reorder";

export default function ProjectsSection() {
  const { draft, setDraft } = useAdminDraft();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "visible" | "hidden">("all");
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return draft.projects.filter((p) => {
      if (filter === "visible" && p.hidden) return false;
      if (filter === "hidden" && !p.hidden) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
    });
  }, [draft.projects, filter, query]);

  const saveEdit = () => {
    if (!editing) return;
    setDraft({
      ...draft,
      projects: draft.projects.map((p) => (p.id === editing.id ? editing : p)),
    });
    setEditing(null);
  };

  const addProject = () => {
    const item: ProjectItem = {
      id: newItemId("project"),
      title: "New project",
      desc: "",
      image: "Portfolio",
      live: false,
      technologies: [],
      link: "",
      github: "",
    };
    setDraft({ ...draft, projects: [...draft.projects, item] });
    setEditing(item);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2 flex-1 min-w-[200px]">
          <div className="admin-input flex items-center gap-2 pl-2">
            <IconSearch size={16} className="text-[var(--admin-muted)]" />
            <input
              className="flex-1 bg-transparent border-0 outline-none text-sm"
              placeholder="Search projects…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <select
          className="admin-input w-auto"
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
        >
          <option value="all">All</option>
          <option value="visible">Visible</option>
          <option value="hidden">Hidden</option>
        </select>
        <button type="button" className="admin-btn-primary flex items-center gap-1" onClick={addProject}>
          <IconPlus size={16} /> Add
        </button>
      </div>

      <div className="admin-card overflow-hidden w-full admin-table">
        <table className="w-full">
          <thead>
            <tr>
              <th className="w-8" />
              <th>Title</th>
              <th>Live</th>
              <th>Visibility</th>
              <th className="w-12" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((project) => {
              const index = draft.projects.findIndex((p) => p.id === project.id);
              return (
                <tr
                  key={project.id}
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex === null || dragIndex === index) return;
                    setDraft({
                      ...draft,
                      projects: reorderList(draft.projects, dragIndex, index),
                    });
                    setDragIndex(null);
                  }}
                  className="hover:bg-[#0f172a]/80"
                >
                  <td className="text-[var(--admin-muted)] cursor-grab">
                    <IconGripVertical size={16} />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="text-left hover:text-[var(--admin-accent)]"
                      onClick={() => setEditing(project)}
                    >
                      {project.title}
                    </button>
                  </td>
                  <td>{project.live ? "Yes" : "No"}</td>
                  <td>
                    <button
                      type="button"
                      className="text-xs admin-btn-ghost py-1 px-2"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          projects: draft.projects.map((p) =>
                            p.id === project.id ? { ...p, hidden: !p.hidden } : p
                          ),
                        })
                      }
                    >
                      {project.hidden ? "Hidden" : "Visible"}
                    </button>
                  </td>
                  <td>
                    <ActionMenu
                      actions={[
                        { label: "Edit", onClick: () => setEditing(project) },
                        {
                          label: project.hidden ? "Show" : "Hide",
                          onClick: () =>
                            setDraft({
                              ...draft,
                              projects: draft.projects.map((p) =>
                                p.id === project.id ? { ...p, hidden: !p.hidden } : p
                              ),
                            }),
                        },
                        {
                          label: "Delete",
                          danger: true,
                          onClick: () => setDeleteId(project.id || null),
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

      <SideDrawer
        open={Boolean(editing)}
        title={editing?.title || "Project"}
        onClose={() => setEditing(null)}
        footer={
          <button type="button" className="admin-btn-primary w-full" onClick={saveEdit}>
            Apply changes
          </button>
        }
      >
        {editing && (
          <>
            <label className="text-xs text-[var(--admin-muted)]">Title</label>
            <input
              className="admin-input"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
            />
            <label className="text-xs text-[var(--admin-muted)]">Description</label>
            <textarea
              className="admin-input min-h-[100px]"
              value={editing.desc}
              onChange={(e) => setEditing({ ...editing, desc: e.target.value })}
            />
            <label className="text-xs text-[var(--admin-muted)]">Technologies (comma-separated)</label>
            <input
              className="admin-input"
              value={csv(editing.technologies)}
              onChange={(e) => setEditing({ ...editing, technologies: fromCsv(e.target.value) })}
            />
            <label className="text-xs text-[var(--admin-muted)]">Live URL</label>
            <input
              className="admin-input"
              value={editing.link}
              onChange={(e) => setEditing({ ...editing, link: e.target.value })}
            />
            <label className="text-xs text-[var(--admin-muted)]">GitHub</label>
            <input
              className="admin-input"
              value={editing.github}
              onChange={(e) => setEditing({ ...editing, github: e.target.value })}
            />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editing.live}
                onChange={(e) => setEditing({ ...editing, live: e.target.checked })}
              />
              Show live badge
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={!!editing.hidden}
                onChange={(e) => setEditing({ ...editing, hidden: e.target.checked })}
              />
              Hidden on public site
            </label>
            <ImageDropzone
              previewSrc={resolveMedia(editing.image)}
              onPick={(dataUrl) => setEditing({ ...editing, image: dataUrl })}
            />
          </>
        )}
      </SideDrawer>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete project?"
        message="This removes the project from your draft. Publish to apply on the live site."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          setDraft({
            ...draft,
            projects: draft.projects.filter((p) => p.id !== deleteId),
          });
          setDeleteId(null);
        }}
      />
    </div>
  );
}