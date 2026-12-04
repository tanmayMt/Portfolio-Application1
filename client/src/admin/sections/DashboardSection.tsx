import { IconEye, IconRocket } from "@tabler/icons-react";
import { useAdminDraft } from "../hooks/useAdminDraft";

type Props = {
  onOpenVisual?: () => void;
};

export default function DashboardSection({ onOpenVisual }: Props) {
  const { draft, published, hasDraft } = useAdminDraft();
  const stats = [
    { label: "Projects", value: draft.projects.length },
    { label: "Technologies", value: draft.technologies.filter((t) => t.active).length },
    { label: "Experience", value: draft.experience.length },
    { label: "Education", value: draft.education.length },
    { label: "Social links", value: draft.socialLinks.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[var(--admin-muted)] text-sm max-w-2xl">
            Edit content in the sidebar lists or the visual editor. <strong className="text-white">Save draft</strong>{" "}
            keeps changes local; <strong className="text-white">Publish</strong> writes to the server for every visitor.
          </p>
        </div>
        {onOpenVisual && (
          <button type="button" className="admin-btn-primary flex items-center gap-2" onClick={onOpenVisual}>
            <IconEye size={18} /> Open visual editor
          </button>
        )}
      </div>

      {hasDraft && (
        <div className="admin-card p-4 border-amber-500/40 text-amber-200 text-sm flex items-start gap-3">
          <IconRocket size={18} className="mt-0.5 shrink-0" />
          <div>
            You have unpublished draft changes. Publish from the toolbar when ready, or discard to restore the live
            version.
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="admin-card p-4">
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-[var(--admin-muted)] uppercase tracking-wide mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="admin-card p-4 text-sm text-[var(--admin-muted)] space-y-1">
        <p>
          Live site: <span className="text-white">{published.info.name}</span>
        </p>
        <p>
          Draft email: <span className="text-white">{draft.info.email}</span>
        </p>
      </div>
    </div>
  );
}
