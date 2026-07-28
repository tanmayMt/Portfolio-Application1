import {
  IconBrandGithub,
  IconBrandGmail,
  IconBrandInstagram,
  IconBrandLeetcode,
  IconBrandLinkedin,
  IconPhoneCall,
} from "@tabler/icons-react";
import type { SocialLink } from "../types/content";

const ICONS = {
  linkedin: IconBrandLinkedin,
  github: IconBrandGithub,
  gmail: IconBrandGmail,
  phone: IconPhoneCall,
  instagram: IconBrandInstagram,
  leetcode: IconBrandLeetcode,
} as const;

export function getSocialIcon(icon: SocialLink["icon"]) {
  return ICONS[icon] || IconBrandGithub;
}
