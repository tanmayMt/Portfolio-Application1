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
  IconExternalLink,
  IconX,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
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

const NAV_GROUPS: { label: string; items: { id: AdminSection; label: string; icon: ReactNode }[] }[] = [
  {
    label: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", icon: <IconDashboard size={20} /> },
      { id: "visual", label: "Visual editor", icon: <IconEye size={20} /> },
    ],
  },
  {
    label: "Content",
    items: [
      { id: "profile", label: "Profile", icon: <IconUser size={20} /> },
      { id: "projects", label: "Projects", icon: <IconBriefcase size={20} /> },
      { id: "technologies", label: "Technologies", icon: <IconCpu size={20} /> },
      { id: "experience", label: "Experience", icon: <IconBriefcase size={20} /> },
      { id: "education", label: "Education", icon: <IconSchool size={20} /> },
      { id: "social", label: "Social links", icon: <IconLink size={20} /> },
      { id: "navigation", label: "Navigation", icon: <IconRoute size={20} /> },
    ],
  },
  {
    label: "System",
    items: [{ id: "settings", label: "Settings", icon: <IconSettings size={20} /> }],
  },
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
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [section]);

  const NavButtons = ({ compact }: { compact: boolean }) => (
    <>
      {NAV_GROUPS.map((group) => (
        <div key={group.label} className="mb-3">
          {!compact && (
            <p className="px-3 mb-1 text-[10px] uppercase tracking-wider text-[var(--admin-muted)]">
              {group.label}
            </p>
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSectionChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  section === item.id
                    ? "bg-[var(--admin-accent)] text-white shadow-sm"
                    : "text-[var(--admin-muted)] hover:bg-[var(--admin-surface)] hover:text-white"
                } ${compact ? "justify-center" : ""}`}
                title={item.label}
              >
                {item.icon}
                {!compact && <span>{item.label}</span>}
              </button>
            ))}
          </div>
        </div>
      ))}
    </>
  );

  const FooterLinks = ({ compact }: { compact: boolean }) => (
    <div className="p-2 border-t border-[var(--admin-border)] space-y-1">
      <Link
        to="/"
        target="_blank"
        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[var(--admin-muted)] hover:text-white hover:bg-[var(--admin-surface)] ${
          compact ? "justify-center" : ""
        }`}
        title="View live site"
      >
        <IconExternalLink size={20} />
        {!compact && "View live site"}
      </Link>
      <button
        type="button"
        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-[var(--admin-surface)] ${
          compact ? "justify-center" : ""
        }`}
        onClick={() => void logout()}
        title="Log out"
      >
        <IconLogout size={20} />
        {!compact && "Log out"}
      </button>
    </div>
  );

  return (
    <div className="admin-root flex min-h-screen">
      {/* Desktop sidebar */}
      <aside
        className={`admin-sidebar hidden md:flex flex-col transition-all ${
          collapsed ? "w-16" : "w-60"
        } shrink-0 sticky top-0 h-screen`}
      >
        <div className="flex items-center justify-between px-3 py-4 border-b border-[var(--admin-border)] min-h-[57px]">
          {!collapsed && <span className="font-bold text-sm tracking-wide pl-1">Portfolio CMS</span>}
          <button
            type="button"
            className="text-[var(--admin-muted)] hover:text-white p-1.5 rounded-lg hover:bg-[var(--admin-surface)]"
            onClick={() => setCollapsed((v) => !v)}
            aria-label="Toggle sidebar"
          >
            <IconMenu2 size={20} />
          </button>
        </div>
        <nav className="flex-1 p-2 overflow-y-auto">
          <NavButtons compact={collapsed} />
        </nav>
        <FooterLinks compact={collapsed} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="admin-sidebar absolute left-0 top-0 h-full w-64 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--admin-border)]">
              <span className="font-bold text-sm tracking-wide">Portfolio CMS</span>
              <button type="button" onClick={() => setMobileOpen(false)} className="text-[var(--admin-muted)]">
                <IconX size={20} />
              </button>
            </div>
            <nav className="flex-1 p-2 overflow-y-auto">
              <NavButtons compact={false} />
            </nav>
            <FooterLinks compact={false} />
          </aside>
        </div>
      )}

      <main className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden flex items-center gap-2 px-4 py-3 border-b border-[var(--admin-border)] bg-[#0b1220]">
          <button
            type="button"
            className="text-[var(--admin-muted)] hover:text-white"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <IconMenu2 size={22} />
          </button>
          <span className="font-semibold text-sm">{SECTION_TITLES[section]}</span>
        </div>
        {!hideToolbar && <AdminToolbar title={SECTION_TITLES[section]} />}
        <div className={`flex-1 overflow-auto ${hideToolbar ? "p-0" : "p-4 sm:p-6"}`}>{children}</div>
      </main>
    </div>
  );
}
