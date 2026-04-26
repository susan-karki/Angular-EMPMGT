import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { Employee } from '../../../model/employee.model';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../../../services/employee-service';
import { Auth } from '../../../services/auth';
import { Toast } from '../../../services/toast';

@Component({
  selector: 'app-employee-details',
  imports: [CommonModule, RouterLink],
  templateUrl: './employee-details.html',
  styleUrl: './employee-details.css',
})
export class EmployeeDetails {
  employee = signal<Employee | null>(null);
  isAdmin = false;

  constructor(
    private route: ActivatedRoute,
    private employeeService: EmployeeService,
    private router: Router,
    private auth: Auth,
    private toast: Toast 
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.checkIsAdmin();

    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.employeeService.getEmployeeById(id).subscribe({
      next: (data) => {
        this.employee.set(data);
      },
      error: (err) => {
        console.log("Error fetching the employee", err);
        this.toast.error("Failed to load employee details", "Error");
      }
    });
  }

  checkIsAdmin(): boolean {
    const token = this.auth.getToken();
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
      if (Array.isArray(role)) return role.includes('Admin');
      return role === 'Admin';
    } catch {
      return false;
    }
  }

  getLoggedInUserId(): string | null {
    const token = this.auth.getToken();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
    } catch {
      return null;
    }
  }

  getPhotoUrl(photoPath: string | null): string {
    return photoPath
      ? `http://localhost:50611/image/${photoPath}`
      : 'assets/default-user.png';
  }

  getDepartmentName(dept: number): string {
    switch (dept) {
      case 0: return 'None';
      case 1: return 'IT';
      case 2: return 'HR';
      case 3: return 'Finance';
      default: return 'Unknown';
    }
  }

  goBack() {
    this.router.navigate(['/employee']);
  }

  deleteEmployee() {
    const emp = this.employee();
    if (!emp) return;
    if (!confirm("Are you sure you want to delete this Employee?")) return;
    this.employeeService.deleteEmployee(emp.id).subscribe({
      next: () => {
        this.toast.success("Employee deleted successfully", "Success"); 
        this.router.navigate(['/employee']);
      },
      error: (err) => {
        console.log("delete failed", err);
        this.toast.error("Failed to delete employee", "Error"); 
      }
    });
  }
}



