export interface Education {
  id: number;
  employeeId: number;
  degree: string;
  institution: string;
  fieldOfStudy: string | null;
  yearCompleted: number;
}