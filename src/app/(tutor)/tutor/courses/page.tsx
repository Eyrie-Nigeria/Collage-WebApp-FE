import type { Metadata } from "next";
import { TutorCoursesPage } from "@/features/tutor-dashboard/components/tutor-courses-page";

export const metadata: Metadata = {
  title: "My courses",
};

export default function TutorCoursesRoute() {
  return <TutorCoursesPage />;
}
