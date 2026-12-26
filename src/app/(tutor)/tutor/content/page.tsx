import type { Metadata } from "next";
import { TutorContentLibrary } from "@/features/tutor-dashboard/components/tutor-content-library";

export const metadata: Metadata = {
  title: "Content library",
};

export default function TutorContentRoute() {
  return <TutorContentLibrary />;
}
