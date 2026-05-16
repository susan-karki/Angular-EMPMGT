import { Routes } from '@angular/router';
import { Login } from './auth/login/login';
import { Register } from './auth/register/register';
import { Home } from './pages/home/home';
import { EmployeeCard } from './pages/employee/employee-card/employee-card';
import { CreateEmployee } from './pages/employee/create-employee/create-employee';
import { EditEmployee } from './pages/employee/edit-employee/edit-employee';
import { Admin } from './pages/adminFolder/admin/admin';
import { EmployeeDetails } from './pages/employee/employee-details/employee-details';

export const routes: Routes = [
    {path : "", component : Home},
    {path: "login", component : Login},
    {path: "register", component : Register},
    {path: "employee", component : EmployeeCard},
    {path: "details/:id", component : EmployeeDetails},
    {path: "create", component : CreateEmployee},
    {path: "edit/:id", component : EditEmployee},
    { path: 'admin', component: Admin }
];
