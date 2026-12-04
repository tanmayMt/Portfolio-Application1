import { Timeline, useMatches } from "@mantine/core";
import { IconBriefcaseFilled } from "@tabler/icons-react";
import { useContent } from "../context/ContentContext";
import { isItemVisible } from "../utils/visibility";
import { useEditMode } from "../admin/visual/EditModeContext";
import CmsEditable from "../admin/visual/CmsEditable";
import type { ExperienceItem } from "../types/content";

const TimelineItem = (items: ExperienceItem[], all: ExperienceItem[]) => {
    const size=useMatches({
        xs:15,
        md:20,
    })
    return items.map((item, index) => {
        const pathIndex = all.findIndex((x) => (x.id && item.id ? x.id === item.id : x === item));
        return (
        <Timeline.Item data-aos="fade-up" data-aos-duration="800"
        key={item.id || index} className="!pt-12 !mb-2 sm-mx:!p-1" bullet={<IconBriefcaseFilled className="!text-bgColor" size={size} />} >
        <CmsEditable path={`experience.${pathIndex}`} label={item.role || "Experience"}>
        <div className="border shadow-[0_0_10px_0_#64FFDA50] hover:-translate-y-2 transition transform duration-300 ease-in-out flex flex-col gap-2 border-primaryColor p-4 rounded-2xl sm-mx:p-2">
            <div className="flex gap-2 items-center">
                <div className="flex flex-col">
                    <div className="text-white text-2xl font-semibold sm-mx:text-xl xs-mx:text-lg xsm-mx:text-base">{item.role}</div>
                    <div className="text-lg font-semibold text-textColor md-mx:text-base sm-mx:text-sm xs-mx:text-xs">{item.company} &#x2022; {item.date}</div>
                </div>
            </div>
            <div className="text-textColor leading-6 text-justify md-mx:text-sm xs-mx:text-xs ">
                {item.desc}
            </div>

            <div className="text-lg font-medium text-textColor md-mx:text-base sm-mx:text-sm xs-mx:text-xs flex gap-1"><div className="font-semibold text-white">Skills:</div>
                <div className="flex gap-1 flex-wrap">
                    {
                        item.skills.map((skill, skillIndex) => <div key={skillIndex}> &#x2022; {skill} </div>)
                    }
                </div>
            </div>
        </div>
        </CmsEditable>
    </Timeline.Item>
    )})
}

const Experience = () => {
    const content = useContent();
    const { editMode } = useEditMode();
    const ExperienceInfo = content.experience.filter((item) => isItemVisible(item, editMode));
    const size=useMatches({
        xs:15,
        md:20,
    })
    const dot=useMatches({
        xs:25,
        md:30,
    })
    return <div className="px-16 mx-20 md-mx:px-6 sm-mx:px-2 lg-mx:mx-0 my-10 mb-28 font-mono" id="Experience">
        <h1 className="text-4xl sm-mx:text-3xl xs-mx:text-2xl  mb-10 font-bold text-center text-white"><span className="text-primaryColor"></span>Experience</h1>
        <Timeline color="#64FFDA" active={5} bulletSize={dot} lineWidth={2}>
            {
                TimelineItem(ExperienceInfo, content.experience)
            }
            <Timeline.Item bullet={<IconBriefcaseFilled className="!text-bgColor" size={size} />} ></Timeline.Item>
        </Timeline>
    </div>
}
export default Experience;
