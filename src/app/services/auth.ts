import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  urlAPI = "http://localhost:50611/api/accountapi";
  
  constructor(private http: HttpClient) {}
  
  login(data: any) {
    return this.http.post<any>(`${this.urlAPI}/login`, data);
  }

  register(data: any) {
    return this.http.post(`${this.urlAPI}/register`, data, { responseType: 'text' });
  }

  saveToken(token: string) {
    localStorage.setItem('token', token);
  }

  getToken() {
    return localStorage.getItem('token');
  }

  logout() {
    localStorage.removeItem('token');
  }
  changePassword(data: { currentPassword: string, newPassword: string, confirmPassword: string }) {
  return this.http.post('http://localhost:50611/api/accountapi/change-password', data, { responseType: 'text' });
}
}