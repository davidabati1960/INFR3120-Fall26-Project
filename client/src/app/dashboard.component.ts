import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Incident, IncidentService } from './incident.service';
import { AuthService, errorMessage } from './auth.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  standalone: false
})
export class DashboardComponent implements OnInit {
  incidents: Incident[] = [];
  categoryCounts: { category: string; count: number }[] = [];
  loading = true;
  error = '';

  constructor(
    private incidentService: IncidentService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadIncidents();
  }

  loadIncidents(): void {
    this.loading = true;
    this.error = '';

    this.incidentService.getIncidents().subscribe({
      next: (data) => {
        this.incidents = data;
        this.buildSummary();
        this.loading = false;
      },
      error: (err) => {
        this.error = errorMessage(err);
        this.loading = false;
      }
    });
  }

  buildSummary(): void {
    const counts: { [key: string]: number } = {};
    for (const item of this.incidents) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    this.categoryCounts = Object.entries(counts).map(([category, count]) => ({
      category,
      count
    }));
  }

  deleteIncident(id?: string): void {
    if (!id) {
      return;
    }

    if (!confirm('Are you sure you want to delete this incident?')) {
      return;
    }

    this.incidentService.deleteIncident(id).subscribe({
      next: () => {
        this.loadIncidents();
      },
      error: (err) => {
        if (err.status === 401) {
          this.router.navigate(['/login']);
          return;
        }
        this.error = errorMessage(err);
      }
    });
  }
}
