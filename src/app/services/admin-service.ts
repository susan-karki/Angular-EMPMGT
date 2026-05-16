import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AdminRole, AdminUser, UserRoleViewModel } from '../model/admin.model';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
   apiURL = "http://localhost:5211/api/administrationapi";
  constructor(private http: HttpClient) { }
  listUsers() {
    return this.http.get<AdminUser[]>(`${this.apiURL}/ListUsers`);
  }
  getUser(id: string) {
    return this.http.get<AdminUser>(`${this.apiURL}/EditUser/${id}`);
  }
  updateUser(data: AdminUser) {
    return this.http.put(`${this.apiURL}/EditUser`, data, { responseType: 'text' });
  }
  deleteUser(id: string) {
    return this.http.delete(`${this.apiURL}/DeleteUser/${id}`, { responseType: 'text' });
  }
  listRoles() {
    return this.http.get<AdminRole[]>(`${this.apiURL}/ListRoles`);
  }
  createRole(roleName: string) {
    return this.http.post(`${this.apiURL}/createRole`, { roleName }, { responseType: 'text' });
  }
  deleteRole(id: string) {
    return this.http.delete(`${this.apiURL}/deleteRole/${id}`, { responseType: 'text' });
  }
  getUserRole(userId : string){
    return this.http.get<UserRoleViewModel[]>(`${this.apiURL}/ManageUserRoles/${userId}`);
  }
  asignUserRoles(userId : string, data : UserRoleViewModel[]){
    return this.http.post(`${this.apiURL}/ManageUserRoles/${userId}`, data, {responseType:'text'});
  }

}
