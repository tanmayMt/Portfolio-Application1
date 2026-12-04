import { IconX } from "@tabler/icons-react";

type Props = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export default function SideDrawer({ open, title, onClose, children, footer }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" className="absolute inset-0 bg-black/50" aria-label="Close drawer" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-[#0b1220] border-l border-[var(--admin-border)] h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--admin-border)]">
          <h2 className="font-semibold text-lg">{title}</h2>
          <button type="button" onClick={onClose} className="text-[var(--admin-muted)] hover:text-white">
            <IconX size={22} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-4">{children}</div>
        {footer && <div className="p-5 border-t border-[var(--admin-border)]">{footer}</div>}
      </div>
    </div>
  );
}