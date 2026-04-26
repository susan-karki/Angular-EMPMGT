import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { CommonModule } from '@angular/common';
import { Toast } from '../../services/toast';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {

  constructor(
    private auth: Auth,
    private router: Router,
    private toast: Toast  
  ) {}

  registerForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
    confirmPassword: new FormControl('', [Validators.required])
  });

  get email() {
    return this.registerForm.get('email');
  }

  get password() {
    return this.registerForm.get('password');
  }

  get confirmPassword() {
    return this.registerForm.get('confirmPassword');
  }

  handleRegister() {

    if (this.registerForm.invalid) return;

    const password = this.registerForm.value.password!;
    const confirmPassword = this.registerForm.value.confirmPassword!;

    if (password !== confirmPassword) {
      this.toast.warning("Password and Confirm Password do not match", "Warning");
      return;
    }

    this.auth.register({
      email: this.registerForm.value.email!,
      password: password,
      confirmPassword: confirmPassword
    }).subscribe({
      next: () => {
        this.toast.success("Registered successfully", "Success");
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.log(err);
        this.toast.error(err.error || "Registration failed", "Error"); 
      }
    });
  }
}