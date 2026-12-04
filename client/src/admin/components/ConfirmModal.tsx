type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  danger,
  onConfirm,
  onCancel,
}: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
      <div className="admin-card max-w-md w-full p-6 space-y-4 shadow-xl">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-[var(--admin-muted)]">{message}</p>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="admin-btn-ghost" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            className={`admin-btn-primary ${danger ? "!bg-red-600 hover:!bg-red-700" : ""}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}