import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Incident {
  _id?: string;
  title: string;
  category: string;
  description: string;
  severity: string;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class IncidentService {
  constructor(private http: HttpClient) {}

  getIncidents(): Observable<Incident[]> {
    return this.http.get<Incident[]>('/api/incidents', {
      withCredentials: true
    });
  }

  createIncident(data: Omit<Incident, '_id' | 'status'>): Observable<{ message: string; incident: Incident }> {
    return this.http.post<{ message: string; incident: Incident }>(
      '/api/incidents',
      data,
      { withCredentials: true }
    );
  }

  updateIncident(id: string, data: Omit<Incident, '_id'>): Observable<{ message: string; incident: Incident }> {
    return this.http.put<{ message: string; incident: Incident }>(
      `/api/incidents/${id}`,
      data,
      { withCredentials: true }
    );
  }

  deleteIncident(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `/api/incidents/${id}`,
      { withCredentials: true }
    );
  }
}
