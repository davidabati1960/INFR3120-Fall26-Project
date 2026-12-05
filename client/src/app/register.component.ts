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

    if (form.invalid || !this.fullName.trim()) {
      this.error =
        'Complete all fields. Your password must contain 12–128 characters.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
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
        this.password = '';
        this.confirmPassword = '';
        this.error = errorMessage(error);
      }
    });
  }
}