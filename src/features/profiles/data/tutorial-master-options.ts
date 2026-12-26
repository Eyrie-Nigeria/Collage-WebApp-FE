import { academicLevels } from "@/features/community/data/academic-levels";
import { learningInterests } from "@/features/onboarding/data/learning-interests";
import { learningFormats } from "@/features/onboarding/data/learning-formats";

export const educatorRoles = [
  { id: "medical-doctor", label: "Medical doctor" },
  { id: "student-tutor", label: "Medical student tutor" },
  { id: "lecturer", label: "Lecturer or academic educator" },
  { id: "clinical-instructor", label: "Clinical instructor" },
  { id: "independent-tutor", label: "Independent tutorial master" },
  { id: "other", label: "Other" },
] as const;

export const professionalInterests = [
  { id: "medical-education", label: "Medical education" },
  { id: "clinical-practice", label: "Clinical practice" },
  { id: "research", label: "Research" },
  { id: "public-health", label: "Public health" },
  { id: "exam-preparation", label: "Exam preparation" },
] as const;

export const targetAudiences = [
  { id: "medical-students", label: "Medical students" },
  { id: "preclinical-students", label: "Preclinical students" },
  { id: "clinical-students", label: "Clinical students" },
  { id: "exam-candidates", label: "Exam candidates" },
] as const;

export const teachingSubjects = [
  ...learningInterests,
  { id: "other", label: "Other" },
];

export const profileLevels = academicLevels;
export const profileFormats = learningFormats;
