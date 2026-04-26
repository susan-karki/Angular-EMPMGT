import { Component, signal } from '@angular/core';
import { Employee } from '../../../model/employee.model';
import { EmployeeService } from '../../../services/employee-service';
import { CommonModule } from '@angular/common';
import { RouterLink } from "@angular/router";
import { Auth } from '../../../services/auth';
import { Toast } from '../../../services/toast';

@Component({
  selector: 'app-employee-card',
  imports: [CommonModule, RouterLink],
  templateUrl: './employee-card.html',
  styleUrl: './employee-card.css',
})
export class EmployeeCard {
  employees = signal<Employee[]>([]);
  isAdmin = false;

  constructor(
    private employeeService: EmployeeService,
    private auth: Auth,
    private toast: Toast 
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.checkIsAdmin();
    this.loadEmployees();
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

  getLoggedInEmail(): string | null {
    const token = this.auth.getToken();
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'];
    } catch {
      return null;
    }
  }

  loadEmployees() {
    this.employeeService.getEmployee().subscribe({
      next: (data) => {
        if (this.isAdmin) {
          this.employees.set(data);
        } else {
          const loggedInEmail = this.getLoggedInEmail();
          const myEmployee = data.filter(emp => emp.email === loggedInEmail);
          this.employees.set(myEmployee);
        }
      },
      error: (err) => {
        console.log("Error loading employees:", err);
        this.toast.error("Failed to load employees", "Error"); 
      }
    });
  }

  getPhotoUrl(photoPath: string | null): string {
    return photoPath
      ? `http://localhost:50611/image/${photoPath}`
      : 'assets/default-user.png';
  }
}