import { useState } from "react";
import toast from "react-hot-toast";
import ConfirmModal from "../components/ConfirmModal";
import { useAdminDraft } from "../hooks/useAdminDraft";

export default function SettingsSection() {
  const { restoreDefaults, hasDraft, published } = useAdminDraft();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const runReset = async () => {
    setBusy(true);
    try {
      await restoreDefaults();
      toast.success("Content reset to server defaults");
      setConfirmOpen(false);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(axiosErr.response?.data?.message || "Reset failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div className="admin-card p-6 space-y-2">
        <h2 className="font-semibold text-lg">Publishing</h2>
        <p className="text-sm text-[var(--admin-muted)]">
          Live content is stored on the server (`portfolio-content.json`) and loaded by every visitor via{" "}
          <code className="text-white">GET /content</code>. Drafts stay in this browser until you publish.
        </p>
        <p className="text-sm text-[var(--admin-muted)]">
          Current live profile: <span className="text-white">{published.info.name}</span>
          {hasDraft ? " · local draft differs" : " · draft matches live"}
        </p>
      </div>

      <div className="admin-card p-6 space-y-4 border-red-500/30">
        <h2 className="font-semibold text-lg text-red-300">Danger zone</h2>
        <p className="text-sm text-[var(--admin-muted)]">
          Reset all portfolio content to the bundled defaults on the server. This publishes immediately and clears your
          local draft. Visitors will see the defaults right away.
        </p>
        <button
          type="button"
          className="admin-btn-primary !bg-red-600 hover:!bg-red-700"
          onClick={() => setConfirmOpen(true)}
          disabled={busy}
        >
          Reset all content to defaults
        </button>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title="Reset all content?"
        message="This will overwrite live site content and cannot be undone from the admin UI."
        confirmLabel={busy ? "Resetting…" : "Reset defaults"}
        danger
        onCancel={() => !busy && setConfirmOpen(false)}
        onConfirm={() => void runReset()}
      />
    </div>
  );
}
