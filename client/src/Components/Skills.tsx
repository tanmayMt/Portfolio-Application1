import SkillCard from "./SkillCard";
import { useContent } from "../context/ContentContext";
import { groupTechnologiesByCategory } from "../utils/technologies";

const Skills=()=>{
    const { content } = useContent();
    const groups = groupTechnologiesByCategory(content.technologies);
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
