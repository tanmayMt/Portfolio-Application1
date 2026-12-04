import { useEditMode } from "./EditModeContext";
import { useAdminDraft } from "../hooks/useAdminDraft";

export default function InspectorPanel() {
  const { selectedPath } = useEditMode();
  const { draft } = useAdminDraft();

  if (!selectedPath) {
    return (
      <div className="admin-card p-4 text-sm text-[var(--admin-muted)]">
        Select an element in the preview to inspect it. Use list sections for full field editing.
      </div>
    );
  }

  const match = selectedPath.match(/^projects\.(\d+)$/);
  const project = match ? draft.projects[Number(match[1])] : null;

  return (
    <div className="admin-card p-4 space-y-2 text-sm">
      <p className="text-xs uppercase tracking-wide text-[var(--admin-muted)]">Selection</p>
      <p className="font-mono text-xs break-all">{selectedPath}</p>
      {project && (
        <>
          <p className="font-semibold pt-2">{project.title}</p>
          <p className="text-[var(--admin-muted)] line-clamp-4">{project.desc}</p>
          <p className="text-xs">Edit full details in Projects section.</p>
        </>
      )}
    </div>
  );
}