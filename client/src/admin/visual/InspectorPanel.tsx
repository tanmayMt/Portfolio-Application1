import type { ReactNode } from "react";
import { IconEye, IconEyeOff, IconPlus, IconTrash } from "@tabler/icons-react";
import toast from "react-hot-toast";
import type {
  EducationItem,
  ExperienceItem,
  ProjectItem,
  SocialLink,
  TechnologyItem,
} from "../../types/content";
import { newItemId } from "../../utils/ids";
import { resolveMedia } from "../../utils/media";
import { resolveSkillLogo, SKILL_ICON_OPTIONS } from "../../utils/skillIcons";
import { newTechnologyId } from "../../utils/technologies";
import ImageDropzone from "../components/ImageDropzone";
import { csv, fromCsv } from "../utils/formHelpers";
import { getPathValue, parsePath, setPathValue } from "../utils/contentPaths";
import { useEditMode } from "./EditModeContext";
import { useVisualDraft } from "./VisualDraftContext";

export default function InspectorPanel() {
  const { selectedPath, setSelectedPath } = useEditMode();
  const { draft, setWithHistory } = useVisualDraft();

  if (!selectedPath) {
    return (
      <div className="admin-card p-4 space-y-3 text-sm text-[var(--admin-muted)]">
        <p className="font-medium text-white">Inspector</p>
        <p>Click a highlighted element in the preview to edit it here.</p>
        <ul className="list-disc pl-4 space-y-1 text-xs">
          <li>Text: click to select, edit inline or in this panel</li>
          <li>Images: click to replace</li>
          <li>Cards: open full fields, hide, or delete</li>
        </ul>
      </div>
    );
  }

  const { root, index, field } = parsePath(selectedPath);
  const patch = (path: string, value: unknown) => {
    setWithHistory(setPathValue(draft, path, value));
  };

  if (root === "info") {
    const key = field || "name";
    const value = String(getPathValue(draft, `info.${key}`) ?? "");
    return (
      <div className="admin-card p-4 space-y-3 text-sm">
        <Header path={selectedPath} title="Profile" />
        <FieldLabel>Field</FieldLabel>
        <select
          className="admin-input"
          value={key}
          onChange={(e) => setSelectedPath(`info.${e.target.value}`)}
        >
          {["name", "email", "bio", "stack", "profileImage", "resumeUrl"].map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        {key === "profileImage" ? (
          <ImageDropzone
            label="Profile photo"
            previewSrc={resolveMedia(draft.info.profileImage)}
            onPick={(dataUrl) => patch("info.profileImage", dataUrl)}
          />
        ) : key === "stack" ? (
          <>
            <FieldLabel>Stack (comma-separated)</FieldLabel>
            <input
              className="admin-input"
              value={csv(draft.info.stack)}
              onChange={(e) => patch("info.stack", fromCsv(e.target.value))}
            />
          </>
        ) : key === "bio" ? (
          <>
            <FieldLabel>Bio</FieldLabel>
            <textarea
              className="admin-input min-h-[120px]"
              value={draft.info.bio}
              onChange={(e) => patch("info.bio", e.target.value)}
            />
          </>
        ) : (
          <>
            <FieldLabel>{key}</FieldLabel>
            <input className="admin-input" value={value} onChange={(e) => patch(`info.${key}`, e.target.value)} />
          </>
        )}
      </div>
    );
  }

  if (root === "projects" && index !== undefined) {
    const project = draft.projects[index] as ProjectItem | undefined;
    if (!project) return <Missing />;
    const update = (next: ProjectItem) => {
      const projects = [...draft.projects];
      projects[index] = next;
      setWithHistory({ ...draft, projects });
    };
    return (
      <div className="admin-card p-4 space-y-3 text-sm">
        <Header path={selectedPath} title="Project" />
        <ItemActions
          hidden={!!project.hidden}
          onToggleHidden={() => update({ ...project, hidden: !project.hidden })}
          onDelete={() => {
            setWithHistory({ ...draft, projects: draft.projects.filter((_, i) => i !== index) });
            setSelectedPath(null);
            toast.success("Project removed from draft");
          }}
        />
        <FieldLabel>Title</FieldLabel>
        <input className="admin-input" value={project.title} onChange={(e) => update({ ...project, title: e.target.value })} />
        <FieldLabel>Description</FieldLabel>
        <textarea className="admin-input min-h-[100px]" value={project.desc} onChange={(e) => update({ ...project, desc: e.target.value })} />
        <FieldLabel>Live URL</FieldLabel>
        <input className="admin-input" value={project.link} onChange={(e) => update({ ...project, link: e.target.value })} />
        <FieldLabel>GitHub</FieldLabel>
        <input className="admin-input" value={project.github} onChange={(e) => update({ ...project, github: e.target.value })} />
        <FieldLabel>Technologies</FieldLabel>
        <input
          className="admin-input"
          value={csv(project.technologies)}
          onChange={(e) => update({ ...project, technologies: fromCsv(e.target.value) })}
        />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={project.live} onChange={(e) => update({ ...project, live: e.target.checked })} />
          Live badge
        </label>
        <ImageDropzone
          previewSrc={resolveMedia(project.image)}
          onPick={(dataUrl) => update({ ...project, image: dataUrl })}
        />
        <AddButton
          label="Add project"
          onClick={() => {
            const item: ProjectItem = {
              id: newItemId("project"),
              title: "New project",
              desc: "",
              image: "Portfolio",
              live: false,
              technologies: [],
              link: "",
              github: "",
            };
            setWithHistory({ ...draft, projects: [...draft.projects, item] });
            setSelectedPath(`projects.${draft.projects.length}`);
          }}
        />
      </div>
    );
  }

  if (root === "technologies" && index !== undefined) {
    const tech = draft.technologies[index] as TechnologyItem | undefined;
    if (!tech) return <Missing />;
    const update = (next: TechnologyItem) => {
      const technologies = [...draft.technologies];
      technologies[index] = next;
      setWithHistory({ ...draft, technologies });
    };
    return (
      <div className="admin-card p-4 space-y-3 text-sm">
        <Header path={selectedPath} title="Technology" />
        <ItemActions
          hidden={!tech.active}
          hideLabel={tech.active ? "Deactivate" : "Activate"}
          onToggleHidden={() => update({ ...tech, active: !tech.active })}
          onDelete={() => {
            setWithHistory({
              ...draft,
              technologies: draft.technologies.filter((_, i) => i !== index),
            });
            setSelectedPath(null);
          }}
        />
        <FieldLabel>Name</FieldLabel>
        <input className="admin-input" value={tech.name} onChange={(e) => update({ ...tech, name: e.target.value })} />
        <FieldLabel>Category</FieldLabel>
        <input className="admin-input" value={tech.category} onChange={(e) => update({ ...tech, category: e.target.value })} />
        <FieldLabel>Link</FieldLabel>
        <input className="admin-input" value={tech.link || ""} onChange={(e) => update({ ...tech, link: e.target.value })} />
        <FieldLabel>Icon key</FieldLabel>
        <select className="admin-input" value={tech.logo} onChange={(e) => update({ ...tech, logo: e.target.value })}>
          <option value="">Custom / upload</option>
          {SKILL_ICON_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ImageDropzone
          previewSrc={tech.logo?.startsWith("data:") ? tech.logo : resolveSkillLogo(tech.logo)}
          onPick={(dataUrl) => update({ ...tech, logo: dataUrl })}
        />
        <AddButton
          label="Add technology"
          onClick={() => {
            const item: TechnologyItem = {
              id: newTechnologyId(),
              name: "New technology",
              logo: "",
              category: "Tools",
              displayOrder: draft.technologies.length + 1,
              active: true,
              link: "",
            };
            setWithHistory({ ...draft, technologies: [...draft.technologies, item] });
            setSelectedPath(`technologies.${draft.technologies.length}`);
          }}
        />
      </div>
    );
  }

  if (root === "experience" && index !== undefined) {
    const item = draft.experience[index] as ExperienceItem | undefined;
    if (!item) return <Missing />;
    const update = (next: ExperienceItem) => {
      const experience = [...draft.experience];
      experience[index] = next;
      setWithHistory({ ...draft, experience });
    };
    return (
      <div className="admin-card p-4 space-y-3 text-sm">
        <Header path={selectedPath} title="Experience" />
        <ItemActions
          hidden={!!item.hidden}
          onToggleHidden={() => update({ ...item, hidden: !item.hidden })}
          onDelete={() => {
            setWithHistory({ ...draft, experience: draft.experience.filter((_, i) => i !== index) });
            setSelectedPath(null);
          }}
        />
        <FieldLabel>Role</FieldLabel>
        <input className="admin-input" value={item.role} onChange={(e) => update({ ...item, role: e.target.value })} />
        <FieldLabel>Company</FieldLabel>
        <input className="admin-input" value={item.company} onChange={(e) => update({ ...item, company: e.target.value })} />
        <FieldLabel>Date</FieldLabel>
        <input className="admin-input" value={item.date} onChange={(e) => update({ ...item, date: e.target.value })} />
        <FieldLabel>Description</FieldLabel>
        <textarea className="admin-input min-h-[90px]" value={item.desc || ""} onChange={(e) => update({ ...item, desc: e.target.value })} />
        <FieldLabel>Skills</FieldLabel>
        <input className="admin-input" value={csv(item.skills)} onChange={(e) => update({ ...item, skills: fromCsv(e.target.value) })} />
        <AddButton
          label="Add experience"
          onClick={() => {
            const next: ExperienceItem = {
              id: newItemId("exp"),
              role: "New role",
              company: "Company",
              date: "",
              desc: "",
              skills: [],
            };
            setWithHistory({ ...draft, experience: [...draft.experience, next] });
            setSelectedPath(`experience.${draft.experience.length}`);
          }}
        />
      </div>
    );
  }

  if (root === "education" && index !== undefined) {
    const item = draft.education[index] as EducationItem | undefined;
    if (!item) return <Missing />;
    const update = (next: EducationItem) => {
      const education = [...draft.education];
      education[index] = next;
      setWithHistory({ ...draft, education });
    };
    return (
      <div className="admin-card p-4 space-y-3 text-sm">
        <Header path={selectedPath} title="Education" />
        <ItemActions
          hidden={!!item.hidden}
          onToggleHidden={() => update({ ...item, hidden: !item.hidden })}
          onDelete={() => {
            setWithHistory({ ...draft, education: draft.education.filter((_, i) => i !== index) });
            setSelectedPath(null);
          }}
        />
        <FieldLabel>Degree</FieldLabel>
        <input className="admin-input" value={item.degree} onChange={(e) => update({ ...item, degree: e.target.value })} />
        <FieldLabel>University</FieldLabel>
        <input className="admin-input" value={item.university} onChange={(e) => update({ ...item, university: e.target.value })} />
        <FieldLabel>Year</FieldLabel>
        <input className="admin-input" value={item.year} onChange={(e) => update({ ...item, year: e.target.value })} />
        <FieldLabel>Percentage</FieldLabel>
        <input className="admin-input" value={item.percentage || ""} onChange={(e) => update({ ...item, percentage: e.target.value })} />
        <FieldLabel>DGPA</FieldLabel>
        <input className="admin-input" value={item.dgpa || ""} onChange={(e) => update({ ...item, dgpa: e.target.value })} />
        <AddButton
          label="Add education"
          onClick={() => {
            const next: EducationItem = {
              id: newItemId("edu"),
              degree: "New degree",
              university: "",
              year: "",
            };
            setWithHistory({ ...draft, education: [...draft.education, next] });
            setSelectedPath(`education.${draft.education.length}`);
          }}
        />
      </div>
    );
  }

  if (root === "socialLinks" && index !== undefined) {
    const item = draft.socialLinks[index] as SocialLink | undefined;
    if (!item) return <Missing />;
    const update = (next: SocialLink) => {
      const socialLinks = [...draft.socialLinks];
      socialLinks[index] = next;
      setWithHistory({ ...draft, socialLinks });
    };
    return (
      <div className="admin-card p-4 space-y-3 text-sm">
        <Header path={selectedPath} title="Social link" />
        <ItemActions
          hidden={!!item.hidden}
          onToggleHidden={() => update({ ...item, hidden: !item.hidden })}
          onDelete={() => {
            setWithHistory({
              ...draft,
              socialLinks: draft.socialLinks.filter((_, i) => i !== index),
            });
            setSelectedPath(null);
          }}
        />
        <FieldLabel>Icon</FieldLabel>
        <select
          className="admin-input"
          value={item.icon}
          onChange={(e) => update({ ...item, icon: e.target.value as SocialLink["icon"] })}
        >
          {["linkedin", "github", "gmail", "phone", "instagram", "leetcode"].map((icon) => (
            <option key={icon} value={icon}>
              {icon}
            </option>
          ))}
        </select>
        <FieldLabel>URL</FieldLabel>
        <input className="admin-input" value={item.link} onChange={(e) => update({ ...item, link: e.target.value })} />
        <AddButton
          label="Add social link"
          onClick={() => {
            const next: SocialLink = {
              id: newItemId("social"),
              icon: "github",
              link: "https://",
            };
            setWithHistory({ ...draft, socialLinks: [...draft.socialLinks, next] });
            setSelectedPath(`socialLinks.${draft.socialLinks.length}`);
          }}
        />
      </div>
    );
  }

  return (
    <div className="admin-card p-4 text-sm space-y-2">
      <Header path={selectedPath} title="Selection" />
      <p className="text-[var(--admin-muted)]">Open the matching list section for more structured editing.</p>
    </div>
  );
}

function Header({ path, title }: { path: string; title: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-[var(--admin-muted)]">{title}</p>
      <p className="font-mono text-[10px] break-all text-[var(--admin-muted)] mt-1">{path}</p>
    </div>
  );
}

function FieldLabel({ children }: { children: ReactNode }) {
  return <label className="text-xs text-[var(--admin-muted)] block">{children}</label>;
}

function Missing() {
  return <div className="admin-card p-4 text-sm text-red-400">Item not found in draft.</div>;
}

function ItemActions({
  hidden,
  onToggleHidden,
  onDelete,
  hideLabel,
}: {
  hidden: boolean;
  onToggleHidden: () => void;
  onDelete: () => void;
  hideLabel?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="admin-btn-ghost py-1.5 text-xs flex items-center gap-1" onClick={onToggleHidden}>
        {hidden ? <IconEye size={14} /> : <IconEyeOff size={14} />}
        {hideLabel || (hidden ? "Show" : "Hide")}
      </button>
      <button type="button" className="admin-btn-ghost py-1.5 text-xs text-red-400 flex items-center gap-1" onClick={onDelete}>
        <IconTrash size={14} /> Delete
      </button>
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="admin-btn-ghost w-full flex items-center justify-center gap-1 text-xs" onClick={onClick}>
      <IconPlus size={14} /> {label}
    </button>
  );
}
