import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmployeeService } from '../../../services/employee-service';
import { DepartmentService } from '../../../services/department-service';
import { ActivatedRoute, Router } from '@angular/router';
import { Toast } from '../../../services/toast';
import { EducationService } from '../../../services/education.service';

@Component({
  selector: 'app-edit-employee',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './edit-employee.html',
  styleUrls: ['./edit-employee.css'],
})
export class EditEmployee implements OnInit {

  id!: number;
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  departments: any[] = [];
  isSubmitting = false;
  currentYear = new Date().getFullYear();
  existingEducationIds: number[] = [];

  constructor(
    private employeeService: EmployeeService,
    private educationService: EducationService,
    private departmentService: DepartmentService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: Toast
  ) {}
  editForm = new FormGroup({
    name: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    departmentId: new FormControl<number | null>(null, Validators.required),
    dateOfBirth: new FormControl(''),
    dateOfJoining: new FormControl(''),
    address: new FormControl(''),
    educations: new FormArray<FormGroup>([])
  });

  get educations(): FormArray<FormGroup> {
    return this.editForm.get('educations') as FormArray<FormGroup>;
  }
  newEducationGroup(data?: any): FormGroup {
    return new FormGroup({
      id: new FormControl(data?.id || null),
      degree: new FormControl(data?.degree || '', Validators.required),
      institution: new FormControl(data?.institution || '', Validators.required),
      fieldOfStudy: new FormControl(data?.fieldOfStudy || ''),
      yearCompleted: new FormControl<number | null>(
        data?.yearCompleted || null,
        [
          Validators.required,
          Validators.min(1900),
          Validators.max(new Date().getFullYear())
        ]
      )
    });
  }

  addEducation() {
    this.educations.push(this.newEducationGroup());
  }

  removeEducation(index: number) {
    this.educations.removeAt(index);
  }
  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.departmentService.getDepartments().subscribe({
      next: (res) => {
        this.departments = res;

        this.employeeService.getEmployeeById(this.id).subscribe({
          next: (emp) => {

            this.editForm.patchValue({
              name: emp.name,
              email: emp.email,
              departmentId: emp.departmentId,
              dateOfBirth: emp.dateOfBirth?.substring(0, 10) || '',
              dateOfJoining: emp.dateOfJoining?.substring(0, 10) || '',
              address: emp.address
            });

            if (emp.photoPath) {
              this.previewUrl = 'https://localhost:7001/image/' + emp.photoPath;
            }
            this.educationService.getByEmployee(this.id).subscribe({
              next: (eduList) => {
                this.educations.clear();
                eduList.forEach((e: any) => {
                  this.educations.push(this.newEducationGroup(e));
                  if (e.id) this.existingEducationIds.push(e.id);
                });
              },
              error: () => {
                this.toast.error('Failed to load education records', 'Error');
              }
            });

          },
          error: () => {
            this.toast.error('Failed to load employee', 'Error');
          }
        });

      },
      error: () => {
        this.toast.error('Failed to load departments', 'Error');
      }
    });
  }
  onFileChange(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.previewUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }
  handleUpdate() {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;

    const formData = new FormData();
    formData.append('name', this.editForm.value.name!);
    formData.append('email', this.editForm.value.email!);
    formData.append('departmentId', String(this.editForm.value.departmentId));
    formData.append('dateOfBirth', this.editForm.value.dateOfBirth || '');
    formData.append('dateOfJoining', this.editForm.value.dateOfJoining || '');
    formData.append('address', this.editForm.value.address || '');

    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }
    this.employeeService.updateEmployee(this.id, formData).subscribe({
      next: () => {
        const educationData = this.educations.value;

        if (educationData.length === 0) {
          this.isSubmitting = false;
          this.toast.success('Employee updated successfully', 'Success');
          this.router.navigate(['/details', this.id]);
          return;
        }
        let completed = 0;
        const total = educationData.length;

        educationData.forEach((edu: any) => {
          const payload = {
            employeeId: this.id,
            degree: edu.degree,
            institution: edu.institution,
            fieldOfStudy: edu.fieldOfStudy,
            yearCompleted: edu.yearCompleted
          };

          const request$ = edu.id
            ? this.educationService.update(edu.id, payload)  
            : this.educationService.create({ ...payload });   

          request$.subscribe({
            next: () => {
              completed++;
              if (completed === total) {
                this.isSubmitting = false;
                this.toast.success('Employee updated successfully', 'Success');
                this.router.navigate(['/details', this.id]);
              }
            },
            error: (err: any) => {
              console.error('Education save error:', err);
              completed++;
              if (completed === total) {
                this.isSubmitting = false;
                this.toast.success('Employee updated (some education records may have failed)', 'Warning');
                this.router.navigate(['/details', this.id]);
              }
            }
          });
        });
      },
      error: (err) => {
        console.error('Update employee error:', err);
        this.isSubmitting = false;
        this.toast.error('Update failed', 'Error');
      }
    });
  }

  goBack() {
    this.router.navigate(['/details', this.id]);
  }
}