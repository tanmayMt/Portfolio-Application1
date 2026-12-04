import ProjectCard from "./ProjectCard";
import { useContent } from "../context/ContentContext";
import { resolveMedia } from "../utils/media";
import { isItemVisible } from "../utils/visibility";
import { useEditMode } from "../admin/visual/EditModeContext";
import CmsEditable from "../admin/visual/CmsEditable";

const Projects=()=>{
    const content = useContent();
    const { editMode } = useEditMode();
    const ProjectInfo = content.projects.filter((p) => isItemVisible(p, editMode));
    return (
        <div className="px-16  my-10 font-mono md-mx:px-6" id="Projects">
            <h1 className="text-4xl sm-mx:text-3xl xs-mx:text-2xl text-center mb-10 font-bold text-white">Projects</h1>
            <div className="flex flex-wrap justify-around md-mx:justify-between sm-mx:justify-center gap-4 md-mx:gap-2">
                {
                    ProjectInfo.map((project, index)=>
                        <CmsEditable
                            key={project.id || index}
                            path={`projects.${content.projects.findIndex((p) => p.id === project.id)}`}
                            label={project.title}
                            className="w-[32%] lg-mx:w-[46%] md-mx:w-[48%] sm-mx:w-[90%] xs-mx:w-full"
                        >
                            <ProjectCard
                                fullWidth={false}
                                title={project.title}
                                desc={project.desc}
                                image={resolveMedia(project.image)}
                                live={project.live}
                                link={project.link}
                                github={project.github}
                                technologies={project.technologies}
                            />
                        </CmsEditable>
                    )
                }
            </div>
        </div>
    )
}
export default Projects;