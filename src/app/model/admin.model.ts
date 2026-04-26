export interface AdminUser {
  id: string;
  email: string;
  userName: string;
  roles: string[];
  claims: string[];
}

export interface AdminRole {
  id: string;
  name: string;
}

export interface UserRoleViewModel {
  roleId: string;
  roleName: string;
  isSelected: boolean;
}