export type StudentProfile = {
  name: string;
  college: string;
  branch: string;
  graduationYear: number;
  currentYear: number;
  cgpa: number;
  skills: string[];
};

export const defaultProfile: StudentProfile = {
  name: "Venkat Patibandla",
  college: "GRIET, Hyderabad",
  branch: "CSE",
  graduationYear: 2028,
  currentYear: 3,
  cgpa: 8.28,
  skills: [
    "React",
    "React Native",
    "TypeScript",
    "JavaScript",
    "Node.js",
    "Express",
    "PostgreSQL",
    "Java",
    "SQL",
    "REST APIs",
  ],
};
