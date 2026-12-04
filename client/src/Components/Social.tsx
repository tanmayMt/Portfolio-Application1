import { useContent } from "../context/ContentContext";
import { getSocialIcon } from "../utils/socialIcons";
import { isItemVisible } from "../utils/visibility";
import { useEditMode } from "../admin/visual/EditModeContext";
import CmsEditable from "../admin/visual/CmsEditable";

const Social=()=>{
    const content = useContent();
    const { editMode } = useEditMode();
    const socialIcons=content.socialLinks.filter((link) => isItemVisible(link, editMode)).map((socialLink, index)=>{
        const Icon = getSocialIcon(socialLink.icon);
        const pathIndex = content.socialLinks.findIndex((l) =>
          l.id && socialLink.id ? l.id === socialLink.id : l === socialLink
        );
        return (
        <CmsEditable
          key={socialLink.id || index}
          path={`socialLinks.${pathIndex >= 0 ? pathIndex : index}`}
          label={socialLink.icon}
          as="div"
        >
        <a href={`${socialLink.link}`} target="_blank" rel="noopener noreferrer" className="font-mono text-lg  hover:text-primaryColor hover:-translate-x-1 transition transform duration-300 ease-in-out">
       <div data-aos="fade-up-left" data-aos-duration="800" > <Icon stroke={1.5} className="-rotate-90" size={32} /></div>
    </a>
        </CmsEditable>
        );
    })

    return <div  className="flex md-mx:hidden text-textColor items-center gap-8 fixed bottom-32 -left-48 rotate-90 " >
        {socialIcons}
        <hr className="border w-40 rounded-full  bg-textColor border-textColor"/>
    </div>
}
export default Social;
