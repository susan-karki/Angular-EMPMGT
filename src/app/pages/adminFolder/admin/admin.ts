import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminUser, AdminRole, UserRoleViewModel } from '../../../model/admin.model';
import { Toast } from '../../../services/toast';
import { AdminService } from '../../../services/admin-service';
import { Auth } from '../../../services/auth';

@Component({
  selector: 'app-admin',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  activeTab = 'users';

  users = signal<AdminUser[]>([]);
  roles = signal<AdminRole[]>([]);
  newRoleName = '';
  showRoleModal = false;
  selectedUser: AdminUser | null = null;
  userRoles = signal<UserRoleViewModel[]>([]);
  showAddUserModal = false;
  newUser = { email: '', password: '', confirmPassword: '' };

  constructor(
    private adminService: AdminService,
    private auth: Auth,
    private toast: Toast
  ) {}

  ngOnInit() {
    this.loadUsers();
    this.loadRoles();
  }

  setTab(tab: string) {
    this.activeTab = tab;
  }
  loadUsers() {
    this.adminService.listUsers().subscribe({
      next: async (users: AdminUser[]) => {
        const usersWithRoles = await Promise.all(
          users.map(user => this.fetchUserWithRoles(user))
        );
        this.users.set(usersWithRoles);
      },
      error: () => this.toast.error('Failed to load users', 'Error')
    });
  }

  fetchUserWithRoles(user: AdminUser): Promise<AdminUser> {
    return new Promise((resolve) => {
      this.adminService.getUserRole(user.id).subscribe({
        next: (roles: UserRoleViewModel[]) => {
          const assignedRoles = roles
            .filter(r => r.isSelected)
            .map(r => r.roleName);
          resolve({ ...user, roles: assignedRoles });
        },
        error: () => resolve({ ...user, roles: [] })
      });
    });
  }

  deleteUser(id: string) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    this.adminService.deleteUser(id).subscribe({
      next: () => {
        this.toast.success('User deleted successfully', 'Success');
        this.loadUsers();
      },
      error: () => this.toast.error('Failed to delete user', 'Error')
    });
  }

  openAddUserModal() {
    this.newUser = { email: '', password: '', confirmPassword: '' };
    this.showAddUserModal = true;
  }

  closeAddUserModal() {
    this.showAddUserModal = false;
  }

  saveNewUser() {
    if (!this.newUser.email || !this.newUser.password || !this.newUser.confirmPassword) {
      this.toast.warning('Please fill in all fields', 'Warning');
      return;
    }
    if (this.newUser.password !== this.newUser.confirmPassword) {
      this.toast.warning('Passwords do not match', 'Warning');
      return;
    }
    this.auth.register({
      email: this.newUser.email,
      password: this.newUser.password,
      confirmPassword: this.newUser.confirmPassword
    }).subscribe({
      next: () => {
        this.toast.success('User added successfully', 'Success');
        this.closeAddUserModal();
        this.loadUsers();
      },
      error: (err) => this.toast.error(err.error || 'Failed to add user', 'Error')
    });
  }
  openRoleModal(user: AdminUser) {
    this.selectedUser = user;
    this.showRoleModal = true;
    this.adminService.getUserRole(user.id).subscribe({
      next: (data: UserRoleViewModel[]) => this.userRoles.set(data),
      error: () => this.toast.error('Failed to load user roles', 'Error')
    });
  }

  closeRoleModal() {
    this.showRoleModal = false;
    this.selectedUser = null;
    this.userRoles.set([]);
  }

  toggleRole(roleId: string) {
    this.userRoles.update(roles =>
      roles.map(r => r.roleId === roleId ? { ...r, isSelected: !r.isSelected } : r)
    );
  }

  saveUserRoles() {
    if (!this.selectedUser) return;
    this.adminService.asignUserRoles(this.selectedUser.id, this.userRoles()).subscribe({
      next: () => {
        this.toast.success('Roles assigned successfully', 'Success');
        this.closeRoleModal();
        this.loadUsers(); 
      },
      error: () => this.toast.error('Failed to assign roles', 'Error')
    });
  }

  loadRoles() {
    this.adminService.listRoles().subscribe({
      next: (data: AdminRole[]) => this.roles.set(data),
      error: () => this.toast.error('Failed to load roles', 'Error')
    });
  }

  createRole() {
    if (!this.newRoleName.trim()) {
      this.toast.warning('Please enter a role name', 'Warning');
      return;
    }
    this.adminService.createRole(this.newRoleName.trim()).subscribe({
      next: () => {
        this.toast.success('Role created successfully', 'Success');
        this.newRoleName = '';
        this.loadRoles();
      },
      error: () => this.toast.error('Failed to create role', 'Error')
    });
  }

  deleteRole(id: string) {
    if (!confirm('Are you sure you want to delete this role?')) return;
    this.adminService.deleteRole(id).subscribe({
      next: () => {
        this.toast.success('Role deleted successfully', 'Success');
        this.loadRoles();
      },
      error: () => this.toast.error('Failed to delete role', 'Error')
    });
  }
}