import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Auth } from './auth';
import { Salary } from '../model/salary.model';

export interface SalaryCreateDto {
  employeeId: number;
  netSalary: number;
  salaryStatus: string;
  month: string;
  year: number;
}

@Injectable({
  providedIn: 'root',
})
export class SalaryService {
  apiURL = 'http://localhost:5211/api/salariesapi';

  constructor(private http: HttpClient, private auth: Auth) {}

  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${this.auth.getToken()}`,
      'Content-Type': 'application/json',
    });
  }
  getAll() {
    return this.http.get<Salary[]>(this.apiURL, {
      headers: this.getHeaders(),
    });
  }

  getByEmployee(employeeId: number) {
    return this.http.get<Salary[]>(
      `${this.apiURL}/employee/${employeeId}`,
      { headers: this.getHeaders() }
    );
  }
  create(salary: SalaryCreateDto) {
    return this.http.post<Salary>(
      this.apiURL,
      salary,
      { headers: this.getHeaders() }
    );
  }

  update(id: number, salary: SalaryCreateDto) {
    return this.http.put(
      `${this.apiURL}/${id}`,
      salary,
      { headers: this.getHeaders() }
    );
  }

  delete(id: number) {
    return this.http.delete(`${this.apiURL}/${id}`, {
      headers: this.getHeaders(),
    });
  }
}