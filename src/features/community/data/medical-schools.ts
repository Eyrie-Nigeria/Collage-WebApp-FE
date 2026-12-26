export type MedicalSchool = {
  id: string;
  abbreviation: string;
  name: string;
  logoUrl?: string;
};

export const medicalSchools: readonly MedicalSchool[] = [
  {
    id: "unth",
    abbreviation: "UNTH",
    name: "University of Nigeria Teaching Hospital",
  },
  {
    id: "uith",
    abbreviation: "UITH",
    name: "University of Ilorin Teaching Hospital",
  },
  {
    id: "uch",
    abbreviation: "UCH",
    name: "University College Hospital, Ibadan",
  },
  {
    id: "nauth",
    abbreviation: "NAUTH",
    name: "Nnamdi Azikiwe University Teaching Hospital",
  },
  {
    id: "abuth",
    abbreviation: "ABUTH",
    name: "Ahmadu Bello University Teaching Hospital",
  },
];
