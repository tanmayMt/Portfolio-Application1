import React, { useEffect, useRef, useState } from "react";
import { fileToDataUrl } from "../../utils/contentStore";
import { getPathValue, setPathValue } from "../utils/contentPaths";
import { useEditMode } from "./EditModeContext";
import { useVisualDraftOptional } from "./VisualDraftContext";

type Props = {
  path: string;
  label: string;
  children: React.ReactNode;
  className?: string;
  /** Inline text editing (double-click). */
  kind?: "block" | "text" | "image";
  as?: "div" | "span";
};

export default function CmsEditable({
  path,
  label,
  children,
  className = "",
  kind = "block",
  as = "div",
}: Props) {
  const { editMode, selectedPath, setSelectedPath } = useEditMode();
  const visual = useVisualDraftOptional();
  const textRef = useRef<HTMLSpanElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [editingText, setEditingText] = useState(false);
  const selected = selectedPath === path || Boolean(selectedPath?.startsWith(`${path}.`));

  useEffect(() => {
    if (!selected) setEditingText(false);
  }, [selected]);

  useEffect(() => {
    if (editingText && textRef.current) {
      textRef.current.focus();
      const range = document.createRange();
      range.selectNodeContents(textRef.current);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [editingText]);

  if (!editMode) {
    if (!className) return <>{children}</>;
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const Tag = as;

  const commitText = () => {
    if (!visual || !textRef.current) {
      setEditingText(false);
      return;
    }
    const nextValue = textRef.current.innerText;
    const current = String(getPathValue(visual.draft, path) ?? "");
    if (nextValue !== current) {
      visual.setWithHistory(setPathValue(visual.draft, path, nextValue));
    }
    setEditingText(false);
  };

  const onPickImage = async (file?: File) => {
    if (!file || !visual) return;
    if (!file.type.startsWith("image/")) return;
    const dataUrl = await fileToDataUrl(file);
    visual.setWithHistory(setPathValue(visual.draft, path, dataUrl));
  };

  return (
    <Tag
      className={`cms-editable-wrap is-editable ${selected ? "is-selected" : ""} ${className}`}
      data-cms-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedPath(path);
        if (kind === "image") fileRef.current?.click();
      }}
      onDoubleClick={(e) => {
        if (kind !== "text") return;
        e.preventDefault();
        e.stopPropagation();
        setSelectedPath(path);
        setEditingText(true);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setSelectedPath(path);
        }
      }}
      aria-label={`Edit ${label}`}
    >
      {kind === "text" && editingText ? (
        <span
          ref={textRef}
          contentEditable
          suppressContentEditableWarning
          className="cms-editable-text outline-none"
          onBlur={commitText}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              (e.target as HTMLElement).blur();
            }
            e.stopPropagation();
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {String(getPathValue(visual?.draft ?? ({} as never), path) ?? children ?? "")}
        </span>
      ) : (
        children
      )}
      {kind === "image" && (
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void onPickImage(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      )}
    </Tag>
  );
}
