import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Goal } from '../../models/goal.model';

@Injectable({ providedIn: 'root' })
export class GoalService {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/goals';

  getAll(userId: number | string = 1): Observable<Goal[]> {
    return this.http.get<Goal[]>(`${this.url}?userId=${userId}`);
  }

  create(goal: Goal): Observable<Goal> {
    return this.http.post<Goal>(this.url, goal);
  }

  update(goal: Goal): Observable<Goal> {
    return this.http.put<Goal>(`${this.url}/${goal.id}`, goal);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
