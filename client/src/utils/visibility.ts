export function isItemVisible<T extends { hidden?: boolean }>(item: T, editMode: boolean): boolean {
  if (editMode) return true;
  return !item.hidden;
}