import { Component } from '@angular/core';
import { AuthService } from './auth.service';
@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.component.html'
})
export class HomeComponent {constructor(public auth: AuthService) {}}