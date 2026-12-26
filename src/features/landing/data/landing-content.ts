export type CommunityBenefit = {
  id: string;
  icon: "peers" | "support" | "resources" | "tutors";
  title: string;
  description: string;
};

export const communityBenefits: CommunityBenefit[] = [
  {
    id: "peers",
    icon: "peers",
    title: "Meet people on the same path",
    description:
      "Build connections with fellow medical students who understand the pace and pressure of training.",
  },
  {
    id: "support",
    icon: "support",
    title: "Share the academic journey",
    description:
      "Make room for shared experiences, helpful conversations, and peer support as you work through medical school.",
  },
  {
    id: "resources",
    icon: "resources",
    title: "Find resources for your level",
    description:
      "Keep learning materials relevant to your medical school and current year of study.",
  },
  {
    id: "tutors",
    icon: "tutors",
    title: "Learn with tutors and peers",
    description:
      "Connect your everyday learning with guidance from tutorial masters and other learners.",
  },
];

export const learningSteps = [
  {
    step: "01",
    title: "Join your community",
    description:
      "Create a place for connection with medical students who share the journey.",
  },
  {
    step: "02",
    title: "Choose your learning path",
    description:
      "Select your medical school and current level to find relevant tutors and resources.",
  },
  {
    step: "03",
    title: "Learn at your own pace",
    description:
      "Explore courses, learn from tutorial masters, and build a routine that works for you.",
  },
];
