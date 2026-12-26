import { CommunitySection } from "@/features/landing/components/community-section";
import { FinalCtaSection } from "@/features/landing/components/final-cta-section";
import { HowItWorksSection } from "@/features/landing/components/how-it-works-section";
import { LandingHero } from "@/features/landing/components/landing-hero";
import { LearningPathSection } from "@/features/landing/components/learning-path-section";
import { SchoolCarousel } from "@/features/community/components/school-carousel";
import { TutorShowcase } from "@/features/landing/components/tutor-showcase";

export default function HomePage() {
  return (
    <main id="main-content">
      <LandingHero />
      <CommunitySection />
      <SchoolCarousel />
      <LearningPathSection />
      <TutorShowcase />
      <HowItWorksSection />
      <FinalCtaSection />
    </main>
  );
}
