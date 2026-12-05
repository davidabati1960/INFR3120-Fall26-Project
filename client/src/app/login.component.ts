import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService, errorMessage } from './auth.service';
@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html'
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  busy = false;
  registered = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    route: ActivatedRoute
  ) {
    this.registered =
      route.snapshot.queryParamMap.get('registered') === '1';
  }

  login(form: NgForm): void {
    if (this.busy) {
      return;
    }

    this.error = '';

    if (form.invalid) {
      this.error = 'Enter your email address and password.';
      return;
    }

    this.busy = true;

    this.auth.login(this.email.trim(), this.password).subscribe({
      next: () => {
        this.busy = false;
        this.password = '';
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.busy = false;
        this.password = '';
        this.error = errorMessage(error);
      }
    });
  }
}