export type SocialLink = {
  link: string;
  icon: "linkedin" | "github" | "gmail" | "phone" | "instagram" | "leetcode";
};

export type ProjectItem = {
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
  role: string;
  company: string;
  date: string;
  desc?: string;
  skills: string[];
};

export type EducationItem = {
  degree: string;
  university: string;
  year: string;
  dgpa?: string;
  percentage?: string;
};

export type PortfolioContent = {
  info: {
    name: string;
    email: string;
    stack: string[];
    bio: string;
    profileImage: string;
    resumeUrl: string;
  };
  projects: ProjectItem[];
  technologies: TechnologyItem[];
  socialLinks: SocialLink[];
  experience: ExperienceItem[];
  education: EducationItem[];
  slugs: string[];
};
