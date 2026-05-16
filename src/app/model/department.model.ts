export interface Department {
  id: number;
  name: string;
  description: string | null;
  departmentNavigation?: Department | null;
}