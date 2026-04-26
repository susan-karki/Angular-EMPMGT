import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmployeeService } from '../../../services/employee-service';
import { Router } from '@angular/router';
import { Toast } from '../../../services/toast';

@Component({
  selector: 'app-create-employee',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './create-employee.html',
  styleUrl: './create-employee.css',
})
export class CreateEmployee {
  selectedFile: File | null = null;
  previewUrl: string | null = null;

  departments = [
    { value: 0, label: 'None' },
    { value: 1, label: 'IT' },
    { value: 2, label: 'HR' },
    { value: 3, label: 'Finance' },
  ];

  createForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    department: new FormControl('', [Validators.required]),
  });

  constructor(
    private employeeService: EmployeeService,
    private router: Router,
    private toast: Toast 
  ) {}

  get name() { return this.createForm.get('name') as FormControl; }
  get email() { return this.createForm.get('email') as FormControl; }
  get department() { return this.createForm.get('department') as FormControl; }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  handleCreate() {
    if (this.createForm.invalid) return;
    const formData = new FormData();
    formData.append('name', this.createForm.value.name!);
    formData.append('email', this.createForm.value.email!);
    formData.append('department', this.createForm.value.department!);
    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }
    this.employeeService.createEmployee(formData).subscribe({
      next: () => {
        this.toast.success("Employee created successfully", "Success"); 
        this.router.navigate(['/employee']);
      },
      error: (err) => {
        console.log("error creating employee", err);
        this.toast.error(err.error?.message || "Failed to create employee", "Error"); 
      }
    });
  }

  goBack() {
    this.router.navigate(['/employee']);
  }
}