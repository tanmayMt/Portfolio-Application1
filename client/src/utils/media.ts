import MedicineStore from "../Projects/MedicineStore2.png";
import PortfolioApplication from "../Projects/Portfolio.png";
import StudentManagementSystem from "../Projects/StudentManagementSystem.png";
import TourBookingWebsite from "../Projects/TourBookingWeb.png";
import DoctorAppointmentSystem from "../Projects/DoctorAppointmentSystem.png";
import ElevateBeauty from "../Projects/ElevateBeauty.png";
import RestaurantReservationSystem from "../Projects/RestaurantReservationSystem.png";
import LoginRegistrationSystem from "../Projects/LoginRegistrationSystem.png";
import BillingSystem from "../Projects/BillingSystem.png";
import BlogApplication from "../Projects/BlogApplication.png";
import DevToolboxApp from "../Projects/DevToolboxApp.png";
import profileImg from "../Components/profile.png";

const IMAGE_MAP: Record<string, string> = {
  MedicineStore2: MedicineStore,
  Portfolio: PortfolioApplication,
  StudentManagementSystem,
  TourBookingWeb: TourBookingWebsite,
  DoctorAppointmentSystem,
  ElevateBeauty,
  RestaurantReservationSystem,
  LoginRegistrationSystem,
  BillingSystem,
  BlogApplication,
  DevToolboxApp,
  profile: profileImg,
};

/** Resolve bundled image keys, public paths, or data URLs. */
export function resolveMedia(src: string | undefined | null): string {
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
  return IMAGE_MAP[src] || src;
}

/** Resolve resume/CV paths, uploaded PDF data URLs, or public files. */
export function resolveResumeUrl(src: string | undefined | null): string {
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
  return `/${src.replace(/^\//, "")}`;
}
