import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { EmployeeService } from '../../../services/employee-service';
import { ActivatedRoute, Router } from '@angular/router';
import { Toast } from '../../../services/toast';

@Component({
  selector: 'app-edit-employee',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './edit-employee.html',
  styleUrl: './edit-employee.css',
})
export class EditEmployee implements OnInit {

  id!: number;
  selectedFile: File | null = null;
  previewUrl: string | null = null;

  departments = [
    { value: 0, label: 'None' },
    { value: 1, label: 'IT' },
    { value: 2, label: 'HR' },
    { value: 3, label: 'Finance' },
  ];

  editForm = new FormGroup({
    name: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    department: new FormControl<number | null>(null, Validators.required),
  });

  constructor(
    private employeeService: EmployeeService,
    private router: Router,
    private route: ActivatedRoute,
    private toast: Toast  
  ) {}

  get name() {
    return this.editForm.get('name') as FormControl;
  }

  get email() {
    return this.editForm.get('email') as FormControl;
  }

  get department() {
    return this.editForm.get('department') as FormControl;
  }

  ngOnInit() {
    this.id = Number(this.route.snapshot.paramMap.get('id'));

    this.employeeService.getEmployeeById(this.id).subscribe({
      next: (emp) => {
        this.editForm.patchValue({
          name: emp.name,
          email: emp.email,
          department: emp.department
        });

        if (emp.photoPath) {
          this.previewUrl = "http://localhost:50611/" + emp.photoPath;
        }
      },
      error: (err) => {
        console.log("Error fetching employee", err);
        this.toast.error("Failed to load employee details", "Error"); 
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
    if (this.editForm.invalid) return;

    const formData = new FormData();
    formData.append('name', this.editForm.value.name!);
    formData.append('email', this.editForm.value.email!);
    formData.append('department', String(this.editForm.value.department));

    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }

    this.employeeService.updateEmployee(this.id, formData).subscribe({
      next: () => {
        this.toast.success("Employee updated successfully", "Success");
        this.router.navigate(['/details', this.id]);
      },
      error: (err) => {
        console.log("Update failed", err);
        this.toast.error(err.error?.message || "Failed to update employee", "Error"); 
      }
    });
  }

  goBack() {
    this.router.navigate(['/details', this.id]);
  }
}