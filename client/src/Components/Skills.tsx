import SkillCard from "./SkillCard";
import { useContent } from "../context/ContentContext";
import { groupTechnologiesByCategory } from "../utils/technologies";
import { useEditMode } from "../admin/visual/EditModeContext";
import type { TechnologyItem } from "../types/content";

function groupForEditor(technologies: TechnologyItem[], editMode: boolean) {
  if (!editMode) return groupTechnologiesByCategory(technologies);
  const sorted = [...technologies].sort((a, b) => a.displayOrder - b.displayOrder);
  const categoryOrder = new Map<string, number>();
  sorted.forEach((t) => {
    if (!categoryOrder.has(t.category)) categoryOrder.set(t.category, t.displayOrder);
  });
  const categories = Array.from(new Set(sorted.map((t) => t.category))).sort(
    (a, b) => (categoryOrder.get(a) ?? 0) - (categoryOrder.get(b) ?? 0)
  );
  return categories.map((title) => ({
    title,
    technologies: sorted.filter((t) => t.category === title),
  }));
}

const Skills=()=>{
    const content = useContent();
    const { editMode } = useEditMode();
    const groups = groupForEditor(content.technologies, editMode);
    return <div className="px-16 md-mx:px-6 my-10 font-mono" id="Skills">
            <h1 className="text-4xl sm-mx:text-3xl xs-mx:text-2xl mb-10 font-bold text-center text-white"><span className="text-primaryColor"></span>Skills</h1>
            <div className="flex flex-wrap justify-around md-mx:justify-between sm-mx:justify-center gap-4 md-mx:gap-2">
            {
                groups.map((group, index)=><SkillCard key={index} title={group.title} technologies={group.technologies} />)
            }
            </div>
        </div>
}
export default Skills;
