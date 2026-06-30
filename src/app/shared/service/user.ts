import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class User {
  private apiUrl = 'http://localhost:3000/user';

  constructor(private http: HttpClient) {}

  getUsers(): Observable<JsonServerUser[]> {
    return this.http.get<JsonServerUser[]>(this.apiUrl);
  }

  addUser(data: EmployeePayload): Observable<JsonServerUser> {
    return this.http.post<JsonServerUser>(this.apiUrl, data);
  }

  updateUser(id: number | string, data: EmployeePayload): Observable<JsonServerUser> {
    return this.http.put<JsonServerUser>(`${this.apiUrl}/${id}`, data);
  }

  deleteUser(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
