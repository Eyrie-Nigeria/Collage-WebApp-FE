import type { Metadata } from "next";
import { TutorStudentQuestions } from "@/features/tutor-dashboard/components/tutor-student-questions";

export const metadata: Metadata = {
  title: "Student questions",
};

export default function TutorQuestionsRoute() {
  return <TutorStudentQuestions />;
}
