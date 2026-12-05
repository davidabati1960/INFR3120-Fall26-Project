import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService, errorMessage } from './auth.service';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.component.html'
})
export class RegisterComponent {
  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';
  error = '';
  busy = false;

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  register(form: NgForm): void {
    if (this.busy) {
      return;
    }

    this.error = '';

    if (!this.fullName.trim()) {
      this.error = 'Enter your full name.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {
      this.error = 'Enter a valid email address.';
      return;
    }
    if (this.password.length < 12 || this.password.length > 128) {
      this.error = 'Your password must contain 12–128 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    if (form.invalid) {
      this.error = 'Check the highlighted fields and try again.';
      form.control.markAllAsTouched();
      return;
    }
    this.busy = true;

    this.auth.register({
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password,
      confirmPassword: this.confirmPassword
    }).subscribe({
      next: () => {
        this.busy = false;
        this.password = '';
        this.confirmPassword = '';

        this.router.navigate(['/login'], {
          queryParams: { registered: '1' }
        });
      },
      error: (error) => {
        this.busy = false;
        this.error = errorMessage(error);
      }
    });
  }
}