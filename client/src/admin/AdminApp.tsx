import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { useContentApi } from "../context/ContentContext";
import LoginPanel from "./auth/LoginPanel";
import AdminShell, { AdminSection } from "./layout/AdminShell";
import DashboardSection from "./sections/DashboardSection";
import EducationSection from "./sections/EducationSection";
import ExperienceSection from "./sections/ExperienceSection";
import NavigationSection from "./sections/NavigationSection";
import ProfileSection from "./sections/ProfileSection";
import ProjectsSection from "./sections/ProjectsSection";
import SettingsSection from "./sections/SettingsSection";
import SocialSection from "./sections/SocialSection";
import TechnologiesSection from "./sections/TechnologiesSection";
import VisualEditorSection from "./visual/VisualEditorSection";
import "./admin.css";

function SectionBody({
  section,
  onSectionChange,
}: {
  section: AdminSection;
  onSectionChange: (s: AdminSection) => void;
}) {
  switch (section) {
    case "dashboard":
      return <DashboardSection onOpenVisual={() => onSectionChange("visual")} />;
    case "visual":
      return <VisualEditorSection />;
    case "profile":
      return <ProfileSection />;
    case "projects":
      return <ProjectsSection />;
    case "technologies":
      return <TechnologiesSection />;
    case "experience":
      return <ExperienceSection />;
    case "education":
      return <EducationSection />;
    case "social":
      return <SocialSection />;
    case "navigation":
      return <NavigationSection />;
    case "settings":
      return <SettingsSection />;
    default:
      return null;
  }
}

export default function AdminApp() {
  const { loggedIn, ready } = useContentApi();
  const [section, setSection] = useState<AdminSection>("dashboard");

  if (!ready) {
    return (
      <div className="admin-root flex items-center justify-center min-h-screen text-[var(--admin-muted)]">
        Loading content…
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <>
        <Toaster position="top-right" />
        <LoginPanel />
      </>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <AdminShell
        section={section}
        onSectionChange={setSection}
        hideToolbar={section === "visual"}
      >
        <SectionBody section={section} onSectionChange={setSection} />
      </AdminShell>
    </>
  );
}