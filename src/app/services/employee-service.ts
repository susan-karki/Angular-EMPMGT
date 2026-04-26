import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Employee } from '../model/employee.model';
import { Auth } from './auth';

@Injectable({
  providedIn: 'root',
})
export class EmployeeService {
  apiURL = "http://localhost:50611/api/employees";
  
  constructor(private http: HttpClient, private auth: Auth) {}

  private getHeaders() {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.auth.getToken()}`
    });
  }

  getEmployee() {
    return this.http.get<Employee[]>(this.apiURL, { headers: this.getHeaders() });
  }

  getEmployeeById(id: number) {
    return this.http.get<Employee>(`${this.apiURL}/${id}`, { headers: this.getHeaders() });
  }
    createEmployee(formData: FormData) {
    return this.http.post<Employee>(`${this.apiURL}`,  formData, { headers: this.getHeaders() });
  }
    updateEmployee(id: number, formData : FormData) {
    return this.http.put<Employee>(`${this.apiURL}/${id}`, formData, { headers: this.getHeaders() });
  }
  deleteEmployee(id : number){
    return this.http.delete<Employee>(`${this.apiURL}/${id}`, {headers : this.getHeaders()});

  }
}