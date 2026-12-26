import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/features/landing/components/section-heading";
import { SchoolCard } from "@/features/community/components/school-card";
import { medicalSchools } from "@/features/community/data/medical-schools";
import styles from "@/features/community/components/school-carousel.module.css";

export function SchoolCarousel() {
  return (
    <section
      id="schools"
      aria-labelledby="schools-title"
      className="overflow-hidden border-y border-border/70 bg-card py-20 sm:py-24"
    >
      <Container>
        <SectionHeading
          id="schools-title"
          eyebrow="Local roots, national community"
          title="Medical learners, connected across Nigeria."
          description="Find your school community while staying part of a wider network of medical learners."
        />
      </Container>

      <div className={`mt-10 ${styles.viewport}`}>
        <div className={styles.track}>
          <div className={styles.group}>
            {medicalSchools.map((school) => (
              <SchoolCard
                key={school.id}
                school={school}
                className={styles.card}
              />
            ))}
          </div>
          <div className={styles.group} aria-hidden="true">
            {medicalSchools.map((school) => (
              <SchoolCard
                key={school.id}
                school={school}
                className={styles.card}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
