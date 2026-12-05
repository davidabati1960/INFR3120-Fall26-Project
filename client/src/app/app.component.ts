import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, errorMessage } from './auth.service';
@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  title = 'CyberTrack';
  busy = false;
  error = '';
  menuOpen =false;

  constructor(
    public auth: AuthService,private router: Router ) {}

  ngOnInit(): void {
    this.auth.loadSession();
  }

  logout(): void {
    if (this.busy) {
      return;
    }
    this.busy = true;
    this.error = '';

    this.auth.logout().subscribe({
      next: () => {
        this.busy = false;
        this.router.navigate(['/login']);
      },
      error:(error)=>{
        this.busy = false;
        this.error = errorMessage(error);
      }
    });
  }
}