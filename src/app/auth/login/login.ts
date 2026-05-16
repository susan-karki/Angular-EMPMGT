import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { CommonModule } from '@angular/common';
import { Toast } from '../../services/toast';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  constructor(
    private auth: Auth,
    private router: Router,
    private toast: Toast 
  ) {}

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required])
  });

  get email() {
    return this.loginForm.get("email");
  }

  get password() {
    return this.loginForm.get("password");
  }

  handleLogin() {
    if (this.loginForm.invalid) return;
    this.auth.login(this.loginForm.value).subscribe({
      next: (res) => {
        console.log("login Success :", res);
        this.auth.saveToken(res.token);
        this.toast.success("Logged in successfully", "Success"); 
        this.router.navigate(['/employee']);
      },
      error: (err) => {
        console.log("Login Error :", err);
        this.toast.error(err.error, "Login Failed"); 
      }
    });
  }
}


// make a data base for salary education in salary paid or unpaid, date of joining,  address, date of birth  and department like manager supervisor etc...
// database first Approach so that i can learn about the database and make a 3 to 4 tables in the database and show that in the api??