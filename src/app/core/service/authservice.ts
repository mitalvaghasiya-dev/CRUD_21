import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Authservice {
  private apiUrl = 'http://localhost:3000/authUsers';

  isLoggedin = signal(this.hasToken());

  constructor(private http: HttpClient) {}

  register(data: RegisterPayload): Observable<AuthUser> {
    return this.http.post<AuthUser>(this.apiUrl, data);
  }

  login(data: LoginPayload): Observable<AuthUser[]> {
    const url = `${this.apiUrl}?email=${data.email}&password=${data.password}`;
    return this.http.get<AuthUser[]>(url);
  }

  setSession(user: AuthUser): void {
    localStorage.setItem('token', `json-server-token-${user.id}`);
    localStorage.setItem('user', JSON.stringify(user));
    this.isLoggedin.set(true);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.isLoggedin.set(false);
  }

  hasToken(): boolean {
    return !!localStorage.getItem('token');
  }
}
