export interface Employee {
  id: number;
  name: string;
  email: string;
  photoPath: string | null;
  dateOfBirth: string | null;
  dateOfJoining: string | null;
  address: string | null;
  departmentId: number | null;
}