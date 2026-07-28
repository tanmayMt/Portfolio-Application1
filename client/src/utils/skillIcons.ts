import Java from "../Components/Icons/Java.png";
import JavaScript from "../Components/Icons/JavaScript.png";
import Python from "../Components/Icons/Python.png";
import CPlusPlus from "../Components/Icons/C++.png";
import PHP from "../Components/Icons/PHP.png";
import C from "../Components/Icons/C.png";
import DSA from "../Components/Icons/DSA.png";
import DesignAnalysisAlgorithm from "../Components/Icons/Design Analysis & Algorithm.png";
import MySQL from "../Components/Icons/MySQL.png";
import MongoDB from "../Components/Icons/MongoDB.png";
import NodeJS from "../Components/Icons/NodeJS.png";
import ExpressJS from "../Components/Icons/ExpressJS.png";
import Springboot from "../Components/Icons/Springboot.png";
import ReactJS from "../Components/Icons/ReactJS.png";
import NextJS from "../Components/Icons/NextJS.png";
import Git from "../Components/Icons/Git.png";
import Github from "../Components/Icons/Github.png";
import VSCode from "../Components/Icons/VSCode.png";
import Postman from "../Components/Icons/Postman.png";
import MongoDBCompass from "../Components/Icons/MongoDBCompass.png";
import RestApi from "../Components/Icons/RestAPI.png";
import Docker from "../Components/Icons/Docker.svg";

/** Bundled skill/technology logo keys (admin stores the key or a data URL). */
export const SKILL_ICON_MAP: Record<string, string> = {
  Java,
  JavaScript,
  Python,
  "C++": CPlusPlus,
  PHP,
  C,
  DSA,
  "Design Analysis & Algorithm": DesignAnalysisAlgorithm,
  MySQL,
  MongoDB,
  NodeJS,
  ExpressJS,
  Springboot,
  "REST API": RestApi,
  ReactJS,
  NextJS,
  Git,
  Github,
  "VS Code": VSCode,
  Postman,
  "MongoDB Compass": MongoDBCompass,
  Docker,
};

export function resolveSkillLogo(src: string | undefined | null): string {
  if (!src) return "";
  if (
    src.startsWith("data:") ||
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("/") ||
    src.startsWith("blob:")
  ) {
    return src;
  }
  return SKILL_ICON_MAP[src] || src;
}

export const SKILL_ICON_OPTIONS = Object.keys(SKILL_ICON_MAP);
