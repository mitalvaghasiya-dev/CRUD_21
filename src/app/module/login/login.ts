import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Authservice } from '../../core/service/authservice';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(Authservice);
  private router = inject(Router);
  private toster = inject(ToastrService);

  submitted = false;
  showPassword = false;

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  get field() {
    return this.loginForm.controls;
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  login() {
    this.submitted = true;

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.authService.login(this.loginForm.value as LoginPayload).subscribe({
      next: (users) => {
        if (users.length > 0) {
          this.authService.setSession(users[0]);
          this.toster.success('Login successfully', 'Success');
          this.router.navigate(['/dashboard']);
        } else {
          this.toster.error('Email or password is incorrect', 'Error');
        }
      },
      error: () => {
        this.toster.error('Email or password is incorrect', 'Error');
      },
    });
  }
}
