import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Salary } from '../../../model/salary.model';
import { SalaryService } from '../../../services/salary-service';
import { EmployeeService } from '../../../services/employee-service';
import { EducationService } from '../../../services/education.service';
import { DepartmentService } from '../../../services/department-service';
import { Auth } from '../../../services/auth';

@Component({
  selector: 'app-employee-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-details.html',
  styleUrls: ['./employee-details.css']
})
export class EmployeeDetails implements OnInit {

  private salaryService = inject(SalaryService);
  private employeeService = inject(EmployeeService);
  private educationService = inject(EducationService);
  private departmentService = inject(DepartmentService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(Auth);

  employee = signal<any>(null);
  salaries = signal<Salary[]>([]);
  educations = signal<any[]>([]);
  departments = signal<any[]>([]);
  netSalary = signal<number>(0);

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.departmentService.getDepartments().subscribe({
      next: (deps) => {
        this.departments.set(deps);
        this.loadEmployee(id);
      },
      error: () => this.loadEmployee(id)
    });
  }
  loadEmployee(id: number) {
    this.employeeService.getEmployeeById(id).subscribe({
      next: (emp) => {
        this.employee.set(emp);
        this.refreshSalaries(emp.id);
        this.loadEducations(emp.id);
      },
      error: (err) => console.error('Employee load failed', err)
    });
  }
  refreshSalaries(employeeId: number) {
    this.salaryService.getByEmployee(employeeId).subscribe({
      next: (res) => {
        this.salaries.set(res);

        const total = res.reduce((sum, s) => sum + s.netSalary, 0);
        this.netSalary.set(total);
      },
      error: (err) => console.error('Salary load failed', err)
    });
  }
  loadEducations(employeeId: number) {
    this.educationService.getByEmployee(employeeId).subscribe({
      next: (res) => this.educations.set(res),
      error: (err) => console.error('Education load failed', err)
    });
  }
  getDepartmentName(id: number): string {
    const dept = this.departments().find(d => d.id === id);
    return dept ? dept.name : 'N/A';
  }
  getPhotoUrl(): string {
    const emp = this.employee();
    if (!emp?.photoPath) return '';
    return `http://localhost:5211/image/${emp.photoPath}`;
  }

  onImgError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/default-user.jpeg';
  }
  goBack() {
    this.router.navigate(['/employee']);
  }

  goEdit() {
    const emp = this.employee();
    if (!emp) return;
    this.router.navigate(['/edit', emp.id]);
  }
  isAdmin(): boolean {
    const token = this.auth.getToken();
    if (!token) return false;

    try {
      const payload: any = JSON.parse(atob(token.split('.')[1]));

      const roleClaim =
        'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

      const role = payload[roleClaim];

      return role === 'Admin' || (Array.isArray(role) && role.includes('Admin'));
    } catch {
      return false;
    }
  }
  deleteEmployee() {
    const emp = this.employee();
    if (!emp) return;

    if (!confirm('Are you sure you want to delete this employee?')) return;

    this.employeeService.deleteEmployee(emp.id).subscribe({
      next: () => {
        alert('Employee deleted successfully');
        this.router.navigate(['/employee']);
      },
      error: (err) => console.error('Delete failed', err)
    });
  }
  totalAdded(): number {
    return this.salaries()
      .filter(s => s.netSalary > 0)
      .reduce((a, b) => a + b.netSalary, 0);
  }

  totalDeducted(): number {
    return this.salaries()
      .filter(s => s.netSalary < 0)
      .reduce((a, b) => a + b.netSalary, 0);
  }

  getTotalSalary(): number {
    return this.netSalary();
  }

  getStatus(): string {
    return this.netSalary() >= 0 ? 'Positive' : 'Negative';
  }
}