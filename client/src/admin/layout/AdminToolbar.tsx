import { useState } from "react";
import toast from "react-hot-toast";
import ConfirmModal from "../components/ConfirmModal";
import UnsavedWarning from "../components/UnsavedWarning";
import { useAdminDraft } from "../hooks/useAdminDraft";

type Props = {
  title: string;
};

export default function AdminToolbar({ title }: Props) {
  const { hasDraft, discardDraft, publishDraft, saveDraftLocalOnly, draft } = useAdminDraft();
  const [discardOpen, setDiscardOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const saveDraft = () => {
    saveDraftLocalOnly(draft);
    toast.success("Draft saved locally");
  };

  const publish = async () => {
    setPublishing(true);
    try {
      await publishDraft();
      toast.success("Published to live site");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(axiosErr.response?.data?.message || "Publish failed");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <>
      <UnsavedWarning active={hasDraft} />
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-[var(--admin-border)] bg-[#0b1220]">
        <div>
          <h1 className="text-xl font-semibold">{title}</h1>
          {hasDraft && <p className="text-xs text-amber-400 mt-0.5">Unpublished draft changes</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-btn-ghost" onClick={saveDraft}>
            Save draft
          </button>
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={() => setDiscardOpen(true)}
            disabled={!hasDraft}
          >
            Discard
          </button>
          <button
            type="button"
            className="admin-btn-primary"
            disabled={publishing}
            onClick={() => void publish()}
          >
            {publishing ? "Publishing…" : "Publish"}
          </button>
        </div>
      </header>

      <ConfirmModal
        open={discardOpen}
        title="Discard draft?"
        message="Unpublished changes will be lost and reset to the live published content."
        confirmLabel="Discard changes"
        danger
        onCancel={() => setDiscardOpen(false)}
        onConfirm={() => {
          discardDraft();
          setDiscardOpen(false);
          toast.success("Draft discarded");
        }}
      />
    </>
  );
}
