import { newItemId } from "../../utils/ids";
import ListCrudSection from "./ListCrudSection";
import { csv, fromCsv } from "../utils/formHelpers";
import type { ExperienceItem } from "../../types/content";

export default function ExperienceSection() {
  return (
    <ListCrudSection
      listKey="experience"
      title="Roles"
      getLabel={(item) => `${(item as ExperienceItem).role} · ${(item as ExperienceItem).company}`}
      createEmpty={() => ({
        id: newItemId("exp"),
        role: "New role",
        company: "Company",
        date: "2025 - Present",
        desc: "",
        skills: [],
      })}
      renderFields={(item, setItem) => {
        const exp = item as ExperienceItem;
        return (
          <>
            <label className="text-xs text-[var(--admin-muted)]">Role</label>
            <input className="admin-input" value={exp.role} onChange={(e) => setItem({ ...exp, role: e.target.value })} />
            <label className="text-xs text-[var(--admin-muted)]">Company</label>
            <input
              className="admin-input"
              value={exp.company}
              onChange={(e) => setItem({ ...exp, company: e.target.value })}
            />
            <label className="text-xs text-[var(--admin-muted)]">Date range</label>
            <input className="admin-input" value={exp.date} onChange={(e) => setItem({ ...exp, date: e.target.value })} />
            <label className="text-xs text-[var(--admin-muted)]">Description</label>
            <textarea
              className="admin-input min-h-[80px]"
              value={exp.desc || ""}
              onChange={(e) => setItem({ ...exp, desc: e.target.value })}
            />
            <label className="text-xs text-[var(--admin-muted)]">Skills (comma-separated)</label>
            <input
              className="admin-input"
              value={csv(exp.skills)}
              onChange={(e) => setItem({ ...exp, skills: fromCsv(e.target.value) })}
            />
            <label className="flex gap-2 text-sm items-center">
              <input
                type="checkbox"
                checked={!!exp.hidden}
                onChange={(e) => setItem({ ...exp, hidden: e.target.checked })}
              />
              Hidden on public site
            </label>
          </>
        );
      }}
    />
  );
}