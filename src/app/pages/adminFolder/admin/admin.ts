import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../services/admin-service';
import { Auth } from '../../../services/auth';
import { Toast } from '../../../services/toast';
import { EmployeeService } from '../../../services/employee-service';
import { SalaryService } from '../../../services/salary-service';
import { AdminUser, AdminRole, UserRoleViewModel } from '../../../model/admin.model';
import { Salary } from '../../../model/salary.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css'],
})
export class Admin {

  private adminService = inject(AdminService);
  private auth = inject(Auth);
  private toast = inject(Toast);
  private salaryService = inject(SalaryService);
  private employeeService = inject(EmployeeService);

  isAdmin = signal(true); 
  activeTab = signal<'users' | 'roles' | 'salary'>('users');

  users = signal<AdminUser[]>([]);
  roles = signal<AdminRole[]>([]);
  employees = signal<any[]>([]);
  allSalaries = signal<Salary[]>([]);
  showRoleModal = signal(false);
  selectedUser = signal<AdminUser | null>(null);
  userRoles = signal<UserRoleViewModel[]>([]);

  showAddUserModal = signal(false);
  newUser = signal({ email: '', password: '', confirmPassword: '' });

  newRoleName = signal('');

  showAddSalaryModal = signal(false);

  newSalary = signal({
    employeeId: 0,
    netSalary: 0,
    salaryStatus: 'Paid' as 'Paid' | 'Unpaid' | 'Partial',
    month: '',
    year: new Date().getFullYear()
  });

  showEditSalaryModal = signal(false);

  editSalary = signal({
    id: 0,
    employeeId: 0,
    netSalary: 0,
    salaryStatus: 'Paid' as 'Paid' | 'Unpaid' | 'Partial',
    month: '',
    year: new Date().getFullYear()
  });

  ngOnInit() {
    this.loadUsers();
    this.loadRoles();
    this.loadEmployees();
  }

  setTab(tab: 'users' | 'roles' | 'salary') {
    this.activeTab.set(tab);
    if (tab === 'salary') this.loadAllSalaries();
  }

  loadUsers() {
    this.adminService.listUsers().subscribe({
      next: async (users) => {
        const enriched = await Promise.all(users.map(u => this.fetchUserRoles(u)));
        this.users.set(enriched);
      },
      error: () => this.toast.error('Failed to load users', 'Error')
    });
  }

  fetchUserRoles(user: AdminUser): Promise<AdminUser> {
    return new Promise(resolve => {
      this.adminService.getUserRole(user.id).subscribe({
        next: (roles) => {
          const assigned = roles.filter(r => r.isSelected).map(r => r.roleName);
          resolve({ ...user, roles: assigned });
        },
        error: () => resolve({ ...user, roles: [] })
      });
    });
  }

  openAddUserModal() {
    this.showAddUserModal.set(true);
    this.newUser.set({ email: '', password: '', confirmPassword: '' });
  }

  closeAddUserModal() {
    this.showAddUserModal.set(false);
  }

  saveNewUser() {
    const u = this.newUser();

    if (!u.email || !u.password || !u.confirmPassword)
      return this.toast.warning('Fill all fields', 'Warning');

    if (u.password !== u.confirmPassword)
      return this.toast.warning('Passwords do not match', 'Warning');

    this.auth.register(u).subscribe({
      next: () => {
        this.toast.success('User created', 'Success');
        this.closeAddUserModal();
        this.loadUsers();
      },
      error: () => this.toast.error('Failed to create user', 'Error')
    });
  }

  deleteUser(id: string) {
    if (!confirm('Delete user?')) return;

    this.adminService.deleteUser(id).subscribe({
      next: () => {
        this.toast.success('User deleted', 'Success');
        this.loadUsers();
      },
      error: () => this.toast.error('Delete failed', 'Error')
    });
  }
  loadRoles() {
    this.adminService.listRoles().subscribe({
      next: (roles) => this.roles.set(roles),
      error: () => this.toast.error('Failed to load roles', 'Error')
    });
  }

  createRole() {
    const role = this.newRoleName().trim();
    if (!role) return;

    this.adminService.createRole(role).subscribe({
      next: () => {
        this.toast.success('Role created', 'Success');
        this.newRoleName.set('');
        this.loadRoles();
      },
      error: () => this.toast.error('Failed', 'Error')
    });
  }

  deleteRole(id: string) {
    if (!confirm('Delete role?')) return;

    this.adminService.deleteRole(id).subscribe({
      next: () => {
        this.toast.success('Role deleted', 'Success');
        this.loadRoles();
      },
      error: () => this.toast.error('Failed', 'Error')
    });
  }

  openRoleModal(user: AdminUser) {
    this.selectedUser.set(user);
    this.showRoleModal.set(true);

    this.adminService.getUserRole(user.id).subscribe({
      next: (data) => this.userRoles.set(data),
      error: () => this.toast.error('Failed', 'Error')
    });
  }

  closeRoleModal() {
    this.showRoleModal.set(false);
    this.selectedUser.set(null);
  }

  toggleRole(roleId: string) {
    this.userRoles.update(list =>
      list.map(r =>
        r.roleId === roleId ? { ...r, isSelected: !r.isSelected } : r
      )
    );
  }

  saveUserRoles() {
    const user = this.selectedUser();
    if (!user) return;

    this.adminService.asignUserRoles(user.id, this.userRoles()).subscribe({
      next: () => {
        this.toast.success('Updated', 'Success');
        this.closeRoleModal();
        this.loadUsers();
      },
      error: () => this.toast.error('Failed', 'Error')
    });
  }

  loadEmployees() {
    this.employeeService.getEmployee().subscribe({
      next: (data) => this.employees.set(data),
      error: () => this.toast.error('Failed', 'Error')
    });
  }

  loadAllSalaries() {
    this.salaryService.getAll().subscribe({
      next: (data) => this.allSalaries.set(data),
      error: () => this.toast.error('Failed', 'Error')
    });
  }

  openAddSalaryModal() {
    this.showAddSalaryModal.set(true);
  }

  closeAddSalaryModal() {
    this.showAddSalaryModal.set(false);
  }

  saveNewSalary() {
    const s = this.newSalary();

    const payload = {
      employeeId: Number(s.employeeId),
      netSalary: Number(s.netSalary),
      salaryStatus: s.salaryStatus,
      month: s.month,
      year: Number(s.year)
    };

    this.salaryService.create(payload).subscribe({
      next: () => {
        this.toast.success('Added', 'Success');
        this.closeAddSalaryModal();
        this.loadAllSalaries();
      },
      error: () => this.toast.error('Failed', 'Error')
    });
  }

  deleteSalary(id: number) {
    if (!confirm('Delete salary?')) return;

    this.salaryService.delete(id).subscribe({
      next: () => {
        this.toast.success('Deleted', 'Success');
        this.loadAllSalaries();
      },
      error: () => this.toast.error('Failed', 'Error')
    });
  }

  openEditSalaryModal(s: any) {
    this.editSalary.set({ ...s });
    this.showEditSalaryModal.set(true);
  }

  updateSalary() {
    const s = this.editSalary();

    this.salaryService.update(s.id, s).subscribe({
      next: () => {
        this.toast.success('Updated', 'Success');
        this.showEditSalaryModal.set(false);
        this.loadAllSalaries();
      },
      error: () => this.toast.error('Failed', 'Error')
    });
  }
}