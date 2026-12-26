export const academicLevels = [
  { id: "100l", code: "100L", year: "Year 1" },
  { id: "200l", code: "200L", year: "Year 2" },
  { id: "300l", code: "300L", year: "Year 3" },
  { id: "400l", code: "400L", year: "Year 4" },
  { id: "500l", code: "500L", year: "Year 5" },
  { id: "600l", code: "600L", year: "Year 6" },
] as const;

export type AcademicLevel = (typeof academicLevels)[number]["code"];
export type AcademicLevelOption = (typeof academicLevels)[number];
