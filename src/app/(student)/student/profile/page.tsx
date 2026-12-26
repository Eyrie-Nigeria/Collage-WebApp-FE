import type { Metadata } from "next";
import { StudentProfilePage } from "@/features/profiles/components/student-profile-page";

export const metadata: Metadata = {
  title: "Student profile",
  description: "View and manage your College student learning profile.",
};

export default function StudentProfileRoute() {
  return <StudentProfilePage />;
}
