import type { ReactNode } from "react";
import {
  IconDashboard,
  IconEye,
  IconUser,
  IconBriefcase,
  IconCpu,
  IconSchool,
  IconLink,
  IconMenu2,
  IconSettings,
  IconRoute,
  IconLogout,
} from "@tabler/icons-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useContentApi } from "../../context/ContentContext";
import AdminToolbar from "./AdminToolbar";

export type AdminSection =
  | "dashboard"
  | "visual"
  | "profile"
  | "projects"
  | "technologies"
  | "experience"
  | "education"
  | "social"
  | "navigation"
  | "settings";

const NAV: { id: AdminSection; label: string; icon: ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <IconDashboard size={20} /> },
  { id: "visual", label: "Visual editor", icon: <IconEye size={20} /> },
  { id: "profile", label: "Profile", icon: <IconUser size={20} /> },
  { id: "projects", label: "Projects", icon: <IconBriefcase size={20} /> },
  { id: "technologies", label: "Technologies", icon: <IconCpu size={20} /> },
  { id: "experience", label: "Experience", icon: <IconBriefcase size={20} /> },
  { id: "education", label: "Education", icon: <IconSchool size={20} /> },
  { id: "social", label: "Social links", icon: <IconLink size={20} /> },
  { id: "navigation", label: "Navigation", icon: <IconRoute size={20} /> },
  { id: "settings", label: "Settings", icon: <IconSettings size={20} /> },
];

const SECTION_TITLES: Record<AdminSection, string> = {
  dashboard: "Dashboard",
  visual: "Visual editor",
  profile: "Profile & bio",
  projects: "Projects",
  technologies: "Technologies",
  experience: "Experience",
  education: "Education",
  social: "Social links",
  navigation: "Navigation",
  settings: "Settings",
};

type Props = {
  section: AdminSection;
  onSectionChange: (s: AdminSection) => void;
  children: ReactNode;
  hideToolbar?: boolean;
};

export default function AdminShell({ section, onSectionChange, children, hideToolbar }: Props) {
  const { logout } = useContentApi();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="admin-root flex min-h-screen">
      <aside
        className={`admin-sidebar flex flex-col transition-all ${
          sidebarOpen ? "w-60" : "w-16"
        } shrink-0`}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--admin-border)]">
          {sidebarOpen && <span className="font-bold text-sm tracking-wide">Portfolio CMS</span>}
          <button
            type="button"
            className="text-[var(--admin-muted)] hover:text-white"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle sidebar"
          >
            <IconMenu2 size={20} />
          </button>
        </div>
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSectionChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                section === item.id
                  ? "bg-[var(--admin-accent)] text-white"
                  : "text-[var(--admin-muted)] hover:bg-[var(--admin-surface)] hover:text-white"
              }`}
              title={item.label}
            >
              {item.icon}
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-2 border-t border-[var(--admin-border)] space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[var(--admin-muted)] hover:text-white hover:bg-[var(--admin-surface)]"
          >
            {sidebarOpen ? "View live site" : "↗"}
          </Link>
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-[var(--admin-surface)]"
            onClick={() => void logout()}
          >
            <IconLogout size={20} />
            {sidebarOpen && "Log out"}
          </button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0">
        {!hideToolbar && <AdminToolbar title={SECTION_TITLES[section]} />}
        <div className="flex-1 overflow-auto p-6">{children}</div>
      </main>
    </div>
  );
}