import { useAdminDraft } from "../hooks/useAdminDraft";

export default function DashboardSection() {
  const { draft, published, hasDraft } = useAdminDraft();
  const stats = [
    { label: "Projects", value: draft.projects.length },
    { label: "Technologies", value: draft.technologies.filter((t) => t.active).length },
    { label: "Experience", value: draft.experience.length },
    { label: "Education", value: draft.education.length },
  ];

  return (
    <div className="space-y-6">
      <p className="text-[var(--admin-muted)] text-sm">
        Manage portfolio content from the sidebar. Use <strong className="text-white">Save draft</strong>{" "}
        for local previews, then <strong className="text-white">Publish</strong> to persist on the server.
      </p>
      {hasDraft && (
        <div className="admin-card p-4 border-amber-500/40 text-amber-200 text-sm">
          You have unpublished draft changes. Publish or discard from the toolbar.
        </div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="admin-card p-4">
            <div className="text-2xl font-bold">{s.value}</div>
            <div className="text-xs text-[var(--admin-muted)] uppercase tracking-wide">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="admin-card p-4 text-sm text-[var(--admin-muted)]">
        Live site shows <span className="text-white">{published.info.name}</span> · draft may differ until
        you publish.
      </div>
    </div>
  );
}