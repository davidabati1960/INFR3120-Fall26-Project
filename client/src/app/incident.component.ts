import { Component } from '@angular/core';
import { IncidentService } from './incident.service';
import { errorMessage } from './auth.service';

@Component({
  selector: 'app-incident',
  templateUrl: './incident.component.html',
  standalone: false
})
export class IncidentComponent {
  title = '';
  category = '';
  description = '';
  severity = '';
  message = '';
  isError = false;
  submitting = false;

  constructor(private incidentService: IncidentService) {}

  onSubmit(): void {
    if (this.submitting) {
      return;
    }

    this.submitting = true;
    this.message = '';

    this.incidentService.createIncident({
      title: this.title.trim(),
      category: this.category,
      description: this.description.trim(),
      severity: this.severity
    }).subscribe({
      next: (res) => {
        this.isError = false;
        this.message = res.message;
        this.title = '';
        this.category = '';
        this.description = '';
        this.severity = '';
        this.submitting = false;
      },
      error: (err) => {
        this.isError = true;
        this.message = errorMessage(err);
        this.submitting = false;
      }
    });
  }
}
