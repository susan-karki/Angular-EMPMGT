import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmployeeService } from '../../../services/employee-service';
import { DepartmentService } from '../../../services/department-service';
import { Router } from '@angular/router';
import { Toast } from '../../../services/toast';
import { EducationService } from '../../../services/education.service';

@Component({
  selector: 'app-create-employee',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './create-employee.html',
  styleUrls: ['./create-employee.css'],
})
export class CreateEmployee implements OnInit {

  selectedFile: File | null = null;
  previewUrl: string | null = null;
  departments: any[] = [];
  isSubmitting = false;
  currentYear = new Date().getFullYear();

  constructor(
    private employeeService: EmployeeService,
    private educationService: EducationService,
    private departmentService: DepartmentService,
    private router: Router,
    private toast: Toast
  ) {}
  createForm = new FormGroup({
    name: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    departmentId: new FormControl('', Validators.required),

    dateOfBirth: new FormControl(''),
    dateOfJoining: new FormControl(''),
    address: new FormControl(''),

    educations: new FormArray<FormGroup>([])
  });

  get educations(): FormArray<FormGroup> {
    return this.createForm.get('educations') as FormArray<FormGroup>;
  }

  newEducationGroup(): FormGroup {
    return new FormGroup({
      degree: new FormControl('', Validators.required),
      institution: new FormControl('', Validators.required),
      fieldOfStudy: new FormControl(''),
      yearCompleted: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(1900),
        Validators.max(this.currentYear)
      ])
    });
  }

  addEducation() {
    this.educations.push(this.newEducationGroup());
  }

  removeEducation(index: number) {
    this.educations.removeAt(index);
  }

  ngOnInit() {
    this.departmentService.getDepartments().subscribe({
      next: (res) => this.departments = res,
      error: () => this.toast.error('Failed to load departments', 'Error')
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => this.previewUrl = reader.result as string;
      reader.readAsDataURL(file);
    }
  }

  handleCreate() {

    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const departmentId = this.createForm.get('departmentId')?.value;

    if (!departmentId) {
      this.toast.error('Please select a department', 'Error');
      return;
    }

    this.isSubmitting = true;

    const formData = new FormData();

    formData.append('name', this.createForm.get('name')?.value || '');
    formData.append('email', this.createForm.get('email')?.value || '');
    formData.append('departmentId', departmentId.toString());

    formData.append('dateOfBirth', this.createForm.get('dateOfBirth')?.value || '');
    formData.append('dateOfJoining', this.createForm.get('dateOfJoining')?.value || '');
    formData.append('address', this.createForm.get('address')?.value || '');

    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }

    this.employeeService.createEmployee(formData).subscribe({
      next: (emp) => {

        const educationData = this.educations.value;

        if (educationData.length === 0) {
          this.isSubmitting = false;
          this.toast.success('Employee created successfully', 'Success');
          this.router.navigate(['/employee']);
          return;
        }

        let completed = 0;

        educationData.forEach((edu: any) => {
          this.educationService.create({
            employeeId: emp.id,
            degree: edu.degree,
            institution: edu.institution,
            fieldOfStudy: edu.fieldOfStudy,
            yearCompleted: edu.yearCompleted
          }).subscribe({
            next: () => {
              completed++;
              if (completed === educationData.length) {
                this.isSubmitting = false;
                this.toast.success('Employee created successfully', 'Success');
                this.router.navigate(['/employee']);
              }
            },
            error: () => {
              completed++;
              if (completed === educationData.length) {
                this.isSubmitting = false;
                this.toast.success('Employee created (some education failed)', 'Warning');
                this.router.navigate(['/employee']);
              }
            }
          });
        });
      },

      error: () => {
        this.isSubmitting = false;
        this.toast.error('Failed to create employee', 'Error');
      }
    });
  }

  goBack() {
    this.router.navigate(['/employee']);
  }
}