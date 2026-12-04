import { useState } from "react";
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconDeviceTablet,
} from "@tabler/icons-react";
import toast from "react-hot-toast";
import { ContentOverrideProvider } from "../../context/ContentContext";
import { useAdminDraft } from "../hooks/useAdminDraft";
import { useDraftHistory } from "../hooks/useContentHistory";
import { EditModeProvider } from "./EditModeContext";
import InspectorPanel from "./InspectorPanel";
import PortfolioPreview from "./PortfolioPreview";

const VIEWPORTS = [
  { id: "desktop", label: "Desktop", width: 1200, icon: IconDeviceDesktop },
  { id: "tablet", label: "Tablet", width: 768, icon: IconDeviceTablet },
  { id: "mobile", label: "Mobile", width: 390, icon: IconDeviceMobile },
] as const;

export default function VisualEditorSection() {
  const { draft, setDraft, saveDraftLocalOnly, publishDraft, discardDraft, hasDraft } = useAdminDraft();
  const { undo, redo, canUndo, canRedo } = useDraftHistory(draft, setDraft);
  const [viewport, setViewport] = useState<(typeof VIEWPORTS)[number]["id"]>("desktop");
  const width = VIEWPORTS.find((v) => v.id === viewport)?.width ?? 1200;

  const saveDraft = () => {
    saveDraftLocalOnly(draft);
    toast.success("Draft saved");
  };

  const publish = async () => {
    try {
      await publishDraft();
      toast.success("Published");
    } catch {
      toast.error("Publish failed");
    }
  };

  return (
    <EditModeProvider>
      <ContentOverrideProvider content={draft}>
        <div className="space-y-4 -m-6">
          <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 border-b border-[var(--admin-border)] bg-[#0b1220]">
            <div className="flex gap-1">
              {VIEWPORTS.map((v) => {
                const Icon = v.icon;
                return (
                  <button
                    key={v.id}
                    type="button"
                    title={v.label}
                    className={`p-2 rounded-lg ${viewport === v.id ? "bg-[var(--admin-accent)] text-white" : "text-[var(--admin-muted)] hover:bg-[var(--admin-surface)]"}`}
                    onClick={() => setViewport(v.id)}
                  >
                    <Icon size={18} />
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="admin-btn-ghost py-1.5" disabled={!canUndo} onClick={undo}>
                <IconArrowBackUp size={18} />
              </button>
              <button type="button" className="admin-btn-ghost py-1.5" disabled={!canRedo} onClick={redo}>
                <IconArrowForwardUp size={18} />
              </button>
              <button type="button" className="admin-btn-ghost" onClick={saveDraft}>
                Save draft
              </button>
              <button
                type="button"
                className="admin-btn-ghost"
                disabled={!hasDraft}
                onClick={() => {
                  if (window.confirm("Discard draft?")) discardDraft();
                }}
              >
                Discard
              </button>
              <button type="button" className="admin-btn-primary" onClick={() => void publish()}>
                Publish
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-[1fr_280px] gap-4 px-6 pb-6">
            <PortfolioPreview width={width} />
            <div className="space-y-3">
              <InspectorPanel />
              <p className="text-xs text-[var(--admin-muted)]">
                Hidden items appear in preview while editing. Undo/redo tracks changes made in this session.
              </p>
            </div>
          </div>
        </div>
      </ContentOverrideProvider>
    </EditModeProvider>
  );
}