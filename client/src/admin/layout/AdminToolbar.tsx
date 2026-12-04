import toast from "react-hot-toast";
import { useAdminDraft } from "../hooks/useAdminDraft";
import UnsavedWarning from "../components/UnsavedWarning";

type Props = {
  title: string;
};

export default function AdminToolbar({ title }: Props) {
  const { hasDraft, discardDraft, publishDraft, saveDraftLocalOnly, draft } = useAdminDraft();

  const saveDraft = () => {
    saveDraftLocalOnly(draft);
    toast.success("Draft saved locally");
  };

  const publish = async () => {
    try {
      await publishDraft();
      toast.success("Published to live site");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      toast.error(axiosErr.response?.data?.message || "Publish failed");
    }
  };

  const discard = () => {
    if (!window.confirm("Discard unpublished draft changes?")) return;
    discardDraft();
    toast.success("Draft discarded");
  };

  return (
    <>
      <UnsavedWarning active={hasDraft} />
      <header className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[var(--admin-border)] bg-[#0b1220]">
        <div>
          <h1 className="text-xl font-semibold">{title}</h1>
          {hasDraft && <p className="text-xs text-amber-400 mt-0.5">Unsaved draft changes</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="admin-btn-ghost" onClick={saveDraft}>
            Save draft
          </button>
          <button type="button" className="admin-btn-ghost" onClick={discard} disabled={!hasDraft}>
            Discard
          </button>
          <button type="button" className="admin-btn-primary" onClick={() => void publish()}>
            Publish
          </button>
        </div>
      </header>
    </>
  );
}