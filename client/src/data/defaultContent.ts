import type { PortfolioContent, TechnologyItem } from "../types/content";
import { DEFAULT_NAVIGATION } from "../types/content";
import { newTechnologyId } from "../utils/technologies";

const LEGACY_SKILL_GROUPS: { title: string; skills: string[] }[] = [
  { title: "Programming Languages", skills: ["JavaScript", "Java", "Python", "C++", "PHP", "C"] },
  { title: "Data Structure", skills: ["DSA", "Design Analysis & Algorithm"] },
  { title: "Database", skills: ["MySQL", "MongoDB"] },
  { title: "Framework", skills: ["NodeJS", "ExpressJS", "Springboot"] },
  { title: "APIs", skills: ["REST API"] },
  { title: "Libraries/Frontend Technologies", skills: ["ReactJS", "NextJS"] },
  { title: "Tools", skills: ["Git", "Github", "VS Code", "Postman", "MongoDB Compass", "Docker"] },
];

const SKILL_LINKS: Record<string, string> = {
  Java: "https://github.com/tanmayMt/Let-s_Learn_Java.git",
  JavaScript: "https://github.com/tanmayMt/Let-s_Learn_JavaScript.git",
  Python: "https://github.com/tanmayMt/Let-s-Learn-Python.git",
  "C++": "https://github.com/tanmayMt/tanmayMt-Let-s-Learn-C-Plus_Plus.git",
  PHP: "https://github.com/tanmayMt/Let-s-Learn-PHP",
  C: "https://github.com/tanmayMt/Let-s-Learn-C",
  DSA: "https://github.com/tanmayMt/Let-s-Learn-Data_Structure",
  "Design Analysis & Algorithm": "https://github.com/tanmayMt/design-algorithm",
  MySQL: "https://github.com/tanmayMt/SQL-Qusestions-Answers",
  MongoDB: "https://github.com/tanmayMt/Let-s_Learn_mongodb.git",
  NodeJS: "https://github.com/tanmayMt/Let-s_Learn_NodeJS_ExpressJS",
  ExpressJS: "https://github.com/tanmayMt/Let-s_Learn_NodeJS_ExpressJS",
  Springboot: "https://github.com/tanmayMt/Student_Management_System_using_Spring_Boot",
  "REST API": "https://github.com/tanmayMt/RESTs_API_Onging_Project",
  ReactJS: "https://github.com/tanmayMt/Let-s_Learn_ReactJS",
  NextJS: "https://github.com/tanmayMt/Let-s-Learn-NextJs",
  Git: "https://github.com/tanmayMt/Let-s-learn-Git-GitHub",
  Github: "https://github.com/tanmayMt/Let-s-learn-Git-GitHub",
  "VS Code": "https://code.visualstudio.com/",
  Postman: "https://www.postman.com/tanmay30112000",
  "MongoDB Compass": "https://www.mongodb.com/",
  Docker: "https://www.docker.com/",
};

function logoKeyForSkill(name: string): string {
  return name;
}

function buildDefaultTechnologies(): TechnologyItem[] {
  let order = 1;
  return LEGACY_SKILL_GROUPS.flatMap((group) =>
    group.skills.map((name) => ({
      id: `default_${order}`,
      name,
      logo: logoKeyForSkill(name),
      category: group.title.trim(),
      displayOrder: order++,
      active: true,
      link: SKILL_LINKS[name] || "",
    }))
  );
}

const defaultContent: PortfolioContent = {
  navigation: [...DEFAULT_NAVIGATION],
  info: {
    name: "Tanmay Samanta",
    email: "tanmoy587d@gmail.com",
    stack: [
      "Software Developer",
      "Mern Stack Developer",
      "Full Stack Developer",
      "Open Source Contributor",
      "Compuer Science Student",
    ],
    bio: "I'm a Full Stack Software Developer with experience in designing and developing modern web applications using the MERN Stack and Next.js. I enjoy transforming complex business requirements into scalable, efficient, and user-friendly digital solutions. My expertise includes frontend development, backend architecture, REST API development, database design, authentication, and application performance optimization. I continuously explore new technologies and best practices to build reliable software that creates real business value.",
    profileImage: "profile",
    resumeUrl: "Resume.pdf",
  },
  projects: [
    {
      title: "Medicine Store",
      desc: "A medicine store system, also called pharmacy management software, is a tool to help run a pharmacy. It typically helps with tasks like inventory control, billing, and keeping track of customer purchases.",
      image: "MedicineStore2",
      live: true,
      technologies: ["NodeJS", "ExpessJS", "React", "MongoDB", "Git"],
      link: "https://medicine-store-project-using-mern.vercel.app",
      github: "https://github.com/tanmayMt/Medicine-Store-Project-Using-MERN",
    },
    {
      title: "Doctor Appointment System",
      desc: "Doctor-Appointment-Application is a system that helps manage and schedule appointments between patients and doctors. It often involves an online platform for booking, allowing for easier appointment scheduling and better organization for both patients and medical professionals.",
      image: "DoctorAppointmentSystem",
      live: false,
      technologies: ["React", "Springboot", "MongoDB", "Tailwind", "Tabler-Icons", "Firebase"],
      link: "https://doctor-appointment-system-using-mer-tau.vercel.app",
      github: "https://github.com/tanmayMt/Doctor-Appointment-System-using-MERN.git",
    },
    {
      title: "Tour Booking Website",
      desc: "Tour booking system helps tour operators and travel agencies manage tours and reservations. It essentially automates the booking process for both the business and the customer.",
      image: "TourBookingWeb",
      live: false,
      technologies: ["React", "Node.js", "MongoDB", "ExpressJS", "Bootstrap"],
      link: "https://tour-booking-website-using-mern.vercel.app",
      github: "https://github.com/tanmayMt/Tour-Booking-Project-using-MERN",
    },
    {
      title: "Restaurant Reservation System",
      desc: "A web-based restaurant reservation system where customers can book tables online, and restaurant admins can manage reservations.",
      image: "RestaurantReservationSystem",
      live: true,
      technologies: ["NodeJS", "ExpressJS", "React", "MongoDB", "Git"],
      link: "https://restaurant-reservation-system-using-mern.vercel.app",
      github: "https://github.com/tanmayMt/Restaurant-Reservation-System-Using-MERN",
    },
    {
      title: "Student Management System",
      desc: "Student Management System is a software application used to manage information about students in an educational institution.",
      image: "StudentManagementSystem",
      live: false,
      technologies: ["React", "Springboot", "Tailwind", "Tabler-Icons", "MongoDB", "Firebase"],
      link: "https://client-xi-henna.vercel.app",
      github: "https://github.com/tanmayMt/Student_Management_System_using_Spring_Boot",
    },
    {
      title: "Blog Post Application",
      desc: "Blog Application using MERN is a full-stack web application built with MongoDB, Express.js, React.js, and Node.js. It allows users to create, read, update, and delete (CRUD) blog posts. Users can add comments, and the app ensures secure data storage using MongoDB. 🚀",
      image: "BlogApplication",
      live: true,
      technologies: ["NodeJS", "ExpessJS", "React", "MongoDB", "Git"],
      link: "https://blog-application-using-mern.vercel.app",
      github: "https://github.com/tanmayMt/blog-application-using-MERN",
    },
    {
      title: "Dev Toolbox App",
      desc: "A full-stack web application that allows users to paste raw JSON data, validate and format it, and optionally view previously formatted JSON history. 🔧 Tech Stack Frontend: React.js, Axios, Bootstrap Backend: Node.js, Express.js, MongoDB (Mongoose)",
      image: "DevToolboxApp",
      live: false,
      technologies: ["Node.js", "Express", "MongoDB", "ReactJS", "Bootstrap"],
      link: "https://dev-toolbox-beige.vercel.app",
      github: "https://github.com/tanmayMt/dev-toolbox-app",
    },
    {
      title: "Elevate Beauty",
      desc: "This web application that personalizes product recommendations based on user quiz results. Built with modern web technologies, it integrates an engaging quiz interface to understand user preferences and provides tailored beauty product suggestions. It combines user interactivity with data-driven personalization to enhance the shopping experience.",
      image: "ElevateBeauty",
      live: true,
      technologies: ["NodeJS", "ExpessJS", "React", "MongoDB", "Git"],
      link: "https://github.com/tanmayMt/elevate-beauty",
      github: "https://github.com/tanmayMt/elevate-beauty",
    },
    {
      title: "Portfolio Web Application",
      desc: "Portfolio Website helps you create and manage a website specifically designed to showcase your work, skills, and experience. It's essentially an online resume builder with a focus on visual presentation.",
      image: "Portfolio",
      live: false,
      technologies: ["React", "Springboot", "Tailwind", "Heroicons", "Firebase", "MongoDB"],
      link: "https://client-livid-xi.vercel.app",
      github: "https://github.com/tanmayMt/Portfolio-Application-Project-using-MERN",
    },
    {
      title: "Login & Registration System",
      desc: "It allows users to securely register by creating a unique account and log in using their credentials. The system validates user inputs and stores user details for authentication purposes. It is a fundamental application for understanding file handling and user authentication concepts in C.",
      image: "LoginRegistrationSystem",
      live: false,
      technologies: ["Using C Language with File Handling & Structure"],
      link: "https://github.com/tanmayMt/Register-Login-System-using-C",
      github: "https://github.com/tanmayMt/Register-Login-System-using-C",
    },
    {
      title: "Billing System ",
      desc: "This is a Console-based Billing system that allows users to select vegetarian or non-vegetarian items, calculate the bill, and display the total amount.",
      image: "BillingSystem",
      live: false,
      technologies: ["Using C++ with Array"],
      link: "https://github.com/tanmayMt/Register-Login-System-using-C/blob/main/BillingSystem.cpp",
      github: "https://github.com/tanmayMt/Register-Login-System-using-C/blob/main/BillingSystem.cpp",
    },
  ],
  technologies: buildDefaultTechnologies(),
  socialLinks: [
    { link: "https://www.linkedin.com/in/tanmay73", icon: "linkedin" },
    { link: "https://github.com/tanmayMt", icon: "github" },
    { link: "mailto:tanmoy587d@gmail.com", icon: "gmail" },
    { link: "tel:+918768006557", icon: "phone" },
  ],
  experience: [
    {
      role: "Full Stack Developer",
      company: "Benda Infotech",
      date: "Aug 2025 - Present",
      skills: ["NodeJS", "ExpressJS", "React JS", "MySQL", "MongoDB", "Git", "Java", "DSA", "JavaScript"],
    },
    {
      role: "Nextjs Developer Intern",
      company: "Netware Software Pvt.",
      date: "Dec 2024 - Feb 2025",
      skills: ["NextJS", "ReactJS", "JavaScript", "MySQL", "MongoDB", "Git"],
    },
  ],
  education: [
    {
      degree: "Master of Computer Application (MCA)",
      dgpa: "8.72",
      year: "2024",
      university: "Maulana Abul Kalam Azad University of Technology (MAKAUT)",
    },
    {
      degree: "Bachelor of Computer Application (BCA)",
      percentage: "72.34%",
      year: "2021",
      university: "University of Burdwan",
    },
  ],
  slugs: [
    "spring",
    "javascript",
    "java",
    "react",
    "html5",
    "css3",
    "springboot",
    "mongodb",
    "nodedotjs",
    "express",
    "mysql",
    "postgresql",
    "firebase",
    "vercel",
    "git",
    "github",
    "docker",
  ],
};

export function migrateLegacySkillsToTechnologies(
  skills: { title: string; skills: string[] }[]
): TechnologyItem[] {
  let order = 1;
  return skills.flatMap((group) =>
    group.skills.map((name) => ({
      id: newTechnologyId(),
      name,
      logo: logoKeyForSkill(name),
      category: group.title.trim(),
      displayOrder: order++,
      active: true,
      link: SKILL_LINKS[name] || "",
    }))
  );
}

export default defaultContent;
