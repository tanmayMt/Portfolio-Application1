import { useMemo, useState } from "react";
import {
  IconArrowBackUp,
  IconArrowForwardUp,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconDeviceTablet,
} from "@tabler/icons-react";
import toast from "react-hot-toast";
import { ContentOverrideProvider } from "../../context/ContentContext";
import ConfirmModal from "../components/ConfirmModal";
import UnsavedWarning from "../components/UnsavedWarning";
import { useAdminDraft } from "../hooks/useAdminDraft";
import { useDraftHistory } from "../hooks/useContentHistory";
import { EditModeProvider } from "./EditModeContext";
import InspectorPanel from "./InspectorPanel";
import PortfolioPreview from "./PortfolioPreview";
import { VisualDraftProvider } from "./VisualDraftContext";

const VIEWPORTS = [
  { id: "desktop", label: "Desktop", width: 1200, icon: IconDeviceDesktop },
  { id: "tablet", label: "Tablet", width: 768, icon: IconDeviceTablet },
  { id: "mobile", label: "Mobile", width: 390, icon: IconDeviceMobile },
] as const;

export default function VisualEditorSection() {
  const { draft, setDraft, saveDraftLocalOnly, publishDraft, discardDraft, hasDraft } = useAdminDraft();
  const history = useDraftHistory(draft, setDraft);
  const [viewport, setViewport] = useState<(typeof VIEWPORTS)[number]["id"]>("desktop");
  const [discardOpen, setDiscardOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const width = VIEWPORTS.find((v) => v.id === viewport)?.width ?? 1200;

  const visualValue = useMemo(
    () => ({
      draft,
      setWithHistory: history.setWithHistory,
      undo: history.undo,
      redo: history.redo,
      canUndo: history.canUndo,
      canRedo: history.canRedo,
    }),
    [draft, history.setWithHistory, history.undo, history.redo, history.canUndo, history.canRedo]
  );

  const saveDraft = () => {
    saveDraftLocalOnly(draft);
    toast.success("Draft saved locally");
  };

  const publish = async () => {
    setPublishing(true);
    try {
      await publishDraft();
      toast.success("Published to live site");
    } catch {
      toast.error("Publish failed — check login and server");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <EditModeProvider>
      <VisualDraftProvider value={visualValue}>
        <ContentOverrideProvider content={draft}>
          <UnsavedWarning active={hasDraft} />
          <div className="space-y-4 -m-6">
            <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3 border-b border-[var(--admin-border)] bg-[#0b1220]">
              <div className="flex items-center gap-3">
                <h1 className="text-lg font-semibold hidden sm:block">Visual editor</h1>
                <div className="flex gap-1">
                  {VIEWPORTS.map((v) => {
                    const Icon = v.icon;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        title={v.label}
                        className={`p-2 rounded-lg ${
                          viewport === v.id
                            ? "bg-[var(--admin-accent)] text-white"
                            : "text-[var(--admin-muted)] hover:bg-[var(--admin-surface)]"
                        }`}
                        onClick={() => setViewport(v.id)}
                      >
                        <Icon size={18} />
                      </button>
                    );
                  })}
                </div>
                {hasDraft && <span className="text-xs text-amber-400">Unsaved draft</span>}
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <button
                  type="button"
                  className="admin-btn-ghost py-1.5"
                  disabled={!history.canUndo}
                  onClick={history.undo}
                  title="Undo"
                >
                  <IconArrowBackUp size={18} />
                </button>
                <button
                  type="button"
                  className="admin-btn-ghost py-1.5"
                  disabled={!history.canRedo}
                  onClick={history.redo}
                  title="Redo"
                >
                  <IconArrowForwardUp size={18} />
                </button>
                <button type="button" className="admin-btn-ghost" onClick={saveDraft}>
                  Save draft
                </button>
                <button
                  type="button"
                  className="admin-btn-ghost"
                  disabled={!hasDraft}
                  onClick={() => setDiscardOpen(true)}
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
            </div>

            <div className="grid lg:grid-cols-[1fr_320px] gap-4 px-4 sm:px-6 pb-6">
              <PortfolioPreview width={width} />
              <div className="space-y-3 lg:sticky lg:top-4 lg:self-start">
                <InspectorPanel />
                <p className="text-xs text-[var(--admin-muted)] leading-relaxed">
                  Hover to highlight editable regions. Double-click text to edit inline. Changes update the live
                  preview instantly. Publish writes to the server so every visitor sees them.
                </p>
              </div>
            </div>
          </div>

          <ConfirmModal
            open={discardOpen}
            title="Discard draft?"
            message="Unpublished changes will be lost and the draft will reset to the live published content."
            confirmLabel="Discard changes"
            danger
            onCancel={() => setDiscardOpen(false)}
            onConfirm={() => {
              discardDraft();
              setDiscardOpen(false);
              toast.success("Draft discarded");
            }}
          />
        </ContentOverrideProvider>
      </VisualDraftProvider>
    </EditModeProvider>
  );
}
