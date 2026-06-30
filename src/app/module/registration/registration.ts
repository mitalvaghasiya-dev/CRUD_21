import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Authservice } from '../../core/service/authservice';

@Component({
  selector: 'app-registration',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registration.html',
  styleUrl: './registration.scss',
})
export class Registration {
  private fb = inject(FormBuilder);
  private authService = inject(Authservice);
  private router = inject(Router);
  private toster = inject(ToastrService);

  submitted = false;
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;

  registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
  });

  get field() {
    return this.registerForm.controls;
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  register() {
    if (this.isLoading) {
      return;
    }

    this.submitted = true;
    this.field.confirmPassword.setErrors(null);

    if (this.field.password.value !== this.field.confirmPassword.value) {
      this.field.confirmPassword.setErrors({ passwordMismatch: true });
    }

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const payload: RegisterPayload = {
      name: this.field.name.value ?? '',
      email: this.field.email.value ?? '',
      password: this.field.password.value ?? '',
    };

    this.authService.register(payload).subscribe({
      next: () => {
        this.toster.success('Registration successfully', 'Success');
        this.router.navigate(['/login']);
      },
      error: () => {
        this.toster.error('Something went wrong', 'Error');
        this.isLoading = false;
      },
    });
  }
}
