import React, { useMemo, useState } from "react";
import { IconGripVertical, IconPlus, IconSearch } from "@tabler/icons-react";
import ActionMenu from "../components/ActionMenu";
import ConfirmModal from "../components/ConfirmModal";
import SideDrawer from "../components/SideDrawer";
import { useAdminDraft } from "../hooks/useAdminDraft";
import { reorderList } from "../utils/reorder";
import type { EducationItem, ExperienceItem, SocialLink } from "../../types/content";

type ListKey = "experience" | "education" | "socialLinks";
type ListItem = ExperienceItem | EducationItem | SocialLink;

type Props = {
  listKey: ListKey;
  title: string;
  createEmpty: () => ListItem;
  renderFields: (item: ListItem, setItem: (next: ListItem) => void) => React.ReactNode;
  getLabel: (item: ListItem) => string;
};

export default function ListCrudSection({ listKey, title, createEmpty, renderFields, getLabel }: Props) {
  const { draft, setDraft } = useAdminDraft();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "visible" | "hidden">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftItem, setDraftItem] = useState<ListItem | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const items = draft[listKey] as ListItem[];
  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filter === "visible" && item.hidden) return false;
      if (filter === "hidden" && !item.hidden) return false;
      if (!query.trim()) return true;
      return getLabel(item).toLowerCase().includes(query.toLowerCase());
    });
  }, [items, query, getLabel, filter]);

  const openEdit = (item: ListItem) => {
    setEditingId(item.id || null);
    setDraftItem({ ...item });
  };

  const save = () => {
    if (!draftItem) return;
    const next = items.map((item) => (item.id === draftItem.id ? draftItem : item));
    setDraft({ ...draft, [listKey]: next });
    setEditingId(null);
    setDraftItem(null);
  };

  const add = () => {
    const item = createEmpty();
    setDraft({ ...draft, [listKey]: [...items, item] });
    openEdit(item);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    setDraft({ ...draft, [listKey]: items.filter((item) => item.id !== deleteId) });
    setDeleteId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <div className="admin-input flex items-center gap-2 pl-2 flex-1 min-w-[180px]">
          <IconSearch size={16} />
          <input
            className="flex-1 bg-transparent border-0 outline-none text-sm"
            placeholder={`Search ${title.toLowerCase()}…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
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
        <button type="button" className="admin-btn-primary flex items-center gap-1" onClick={add}>
          <IconPlus size={16} /> Add
        </button>
      </div>

      <div className="admin-card admin-table overflow-hidden">
        <table className="w-full">
          <thead>
            <tr>
              <th />
              <th>{title}</th>
              <th>Visibility</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const index = items.findIndex((x) => x.id === item.id);
              return (
                <tr
                  key={item.id}
                  draggable
                  onDragStart={() => setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex === null) return;
                    setDraft({ ...draft, [listKey]: reorderList(items, dragIndex, index) });
                    setDragIndex(null);
                  }}
                >
                  <td>
                    <IconGripVertical size={16} className="text-[var(--admin-muted)] cursor-grab" />
                  </td>
                  <td>
                    <button type="button" className="hover:text-[var(--admin-accent)]" onClick={() => openEdit(item)}>
                      {getLabel(item)}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-btn-ghost text-xs py-1"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          [listKey]: items.map((x) =>
                            x.id === item.id ? { ...x, hidden: !x.hidden } : x
                          ),
                        })
                      }
                    >
                      {item.hidden ? "Hidden" : "Visible"}
                    </button>
                  </td>
                  <td>
                    <ActionMenu
                      actions={[
                        { label: "Edit", onClick: () => openEdit(item) },
                        {
                          label: item.hidden ? "Show" : "Hide",
                          onClick: () =>
                            setDraft({
                              ...draft,
                              [listKey]: items.map((x) =>
                                x.id === item.id ? { ...x, hidden: !x.hidden } : x
                              ),
                            }),
                        },
                        {
                          label: "Delete",
                          danger: true,
                          onClick: () => setDeleteId(item.id || null),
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
        open={Boolean(editingId && draftItem)}
        title={`Edit ${title.slice(0, -1)}`}
        onClose={() => {
          setEditingId(null);
          setDraftItem(null);
        }}
        footer={
          <button type="button" className="admin-btn-primary w-full" onClick={save}>
            Apply
          </button>
        }
      >
        {draftItem && renderFields(draftItem, setDraftItem)}
      </SideDrawer>

      <ConfirmModal
        open={Boolean(deleteId)}
        title={`Delete ${title.slice(0, -1).toLowerCase()}?`}
        message="This removes the item from your draft. Publish to apply on the live site."
        confirmLabel="Delete"
        danger
        onCancel={() => setDeleteId(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
