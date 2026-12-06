import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IncidentService } from './incident.service';
import { AuthService, errorMessage } from './auth.service';

@Component({
  selector: 'app-edit-incident',
  templateUrl: './edit-incident.component.html',
  standalone: false
})
export class EditIncidentComponent implements OnInit {
  incidentId = '';
  title = '';
  category = '';
  description = '';
  severity = '';
  status = 'Open';
  message = '';
  isError = false;
  loading = true;
  submitting = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private incidentService: IncidentService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    // Protect edit page: redirect logged-out users to /login
    if (!this.auth.user) {
      this.router.navigate(['/login']);
      return;
    }

    this.incidentId = this.route.snapshot.paramMap.get('id') || '';

    this.incidentService.getIncidents().subscribe({
      next: (incidents) => {
        const found = incidents.find((item) => item._id === this.incidentId);
        if (!found) {
          this.router.navigate(['/dashboard']);
          return;
        }
        this.title = found.title;
        this.category = found.category;
        this.description = found.description;
        this.severity = found.severity;
        this.status = found.status || 'Open';
        this.loading = false;
      },
      error: (err) => {
        this.isError = true;
        this.message = errorMessage(err);
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.submitting) {
      return;
    }

    this.submitting = true;
    this.message = '';

    this.incidentService.updateIncident(this.incidentId, {
      title: this.title.trim(),
      category: this.category,
      description: this.description.trim(),
      severity: this.severity,
      status: this.status
    }).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        if (err.status === 401) {
          this.router.navigate(['/login']);
          return;
        }
        this.isError = true;
        this.message = errorMessage(err);
        this.submitting = false;
      }
    });
  }
}
