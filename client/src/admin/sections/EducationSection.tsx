import { newItemId } from "../../utils/ids";
import ListCrudSection from "./ListCrudSection";
import type { EducationItem } from "../../types/content";

export default function EducationSection() {
  return (
    <ListCrudSection
      listKey="education"
      title="Degrees"
      getLabel={(item) => (item as EducationItem).degree}
      createEmpty={() => ({
        id: newItemId("edu"),
        degree: "New degree",
        university: "University",
        year: "2025",
      })}
      renderFields={(item, setItem) => {
        const edu = item as EducationItem;
        return (
          <>
            <input
              className="admin-input"
              placeholder="Degree"
              value={edu.degree}
              onChange={(e) => setItem({ ...edu, degree: e.target.value })}
            />
            <input
              className="admin-input"
              placeholder="University"
              value={edu.university}
              onChange={(e) => setItem({ ...edu, university: e.target.value })}
            />
            <input
              className="admin-input"
              placeholder="Year"
              value={edu.year}
              onChange={(e) => setItem({ ...edu, year: e.target.value })}
            />
            <input
              className="admin-input"
              placeholder="DGPA"
              value={edu.dgpa || ""}
              onChange={(e) => setItem({ ...edu, dgpa: e.target.value })}
            />
            <input
              className="admin-input"
              placeholder="Percentage"
              value={edu.percentage || ""}
              onChange={(e) => setItem({ ...edu, percentage: e.target.value })}
            />
            <label className="flex gap-2 text-sm items-center">
              <input
                type="checkbox"
                checked={!!edu.hidden}
                onChange={(e) => setItem({ ...edu, hidden: e.target.checked })}
              />
              Hidden on public site
            </label>
          </>
        );
      }}
    />
  );
}