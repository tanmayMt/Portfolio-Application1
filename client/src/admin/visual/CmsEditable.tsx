import React from "react";
import { useEditMode } from "./EditModeContext";

type Props = {
  path: string;
  label: string;
  children: React.ReactNode;
  className?: string;
};

export default function CmsEditable({ path, label, children, className = "" }: Props) {
  const { editMode, selectedPath, setSelectedPath } = useEditMode();
  if (!editMode) return <>{children}</>;

  const selected = selectedPath === path;
  return (
    <div
      className={`cms-editable-wrap is-editable ${selected ? "is-selected" : ""} ${className}`}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedPath(path);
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
      {children}
    </div>
  );
}