export type SocialLink = {
  id?: string;
  hidden?: boolean;
  link: string;
  icon: "linkedin" | "github" | "gmail" | "phone" | "instagram" | "leetcode";
};

export type ProjectItem = {
  id?: string;
  hidden?: boolean;
  title: string;
  desc: string;
  image: string;
  live: boolean;
  technologies: string[];
  link: string;
  github: string;
};

export type TechnologyItem = {
  id: string;
  name: string;
  logo: string;
  category: string;
  displayOrder: number;
  active: boolean;
  link?: string;
};

export type ExperienceItem = {
  id?: string;
  hidden?: boolean;
  role: string;
  company: string;
  date: string;
  desc?: string;
  skills: string[];
};

export type EducationItem = {
  id?: string;
  hidden?: boolean;
  degree: string;
  university: string;
  year: string;
  dgpa?: string;
  percentage?: string;
};

export const DEFAULT_NAVIGATION = [
  "About",
  "Education",
  "Skills",
  "Projects",
  "Experience",
  "Contact",
] as const;

export type PortfolioContent = {
  info: {
    name: string;
    email: string;
    stack: string[];
    bio: string;
    profileImage: string;
    resumeUrl: string;
  };
  navigation: string[];
  projects: ProjectItem[];
  technologies: TechnologyItem[];
  socialLinks: SocialLink[];
  experience: ExperienceItem[];
  education: EducationItem[];
  slugs: string[];
};