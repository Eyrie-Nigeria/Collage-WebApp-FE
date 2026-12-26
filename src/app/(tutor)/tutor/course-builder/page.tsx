import type { Metadata } from "next";
import { TutorCourseBuilder } from "@/features/tutor-dashboard/components/tutor-course-builder";

export const metadata: Metadata = {
  title: "Course builder",
};

export const instant = false;

export default async function TutorCourseBuilderRoute({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const { id } = await searchParams;
  return <TutorCourseBuilder courseId={typeof id === "string" ? id : null} />;
}
