import React, { createContext, useContext, useMemo, useState } from "react";

type EditModeValue = {
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  selectedPath: string | null;
  setSelectedPath: (path: string | null) => void;
};

const EditModeContext = createContext<EditModeValue | null>(null);

export function EditModeProvider({ children }: { children: React.ReactNode }) {
  const [editMode, setEditMode] = useState(true);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const value = useMemo(
    () => ({ editMode, setEditMode, selectedPath, setSelectedPath }),
    [editMode, selectedPath]
  );
  return <EditModeContext.Provider value={value}>{children}</EditModeContext.Provider>;
}

export function useEditMode() {
  const ctx = useContext(EditModeContext);
  return (
    ctx ?? {
      editMode: false,
      setEditMode: () => undefined,
      selectedPath: null,
      setSelectedPath: () => undefined,
    }
  );
}