import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse, User } from '../models/user.model';
import { ApiResponse, extractData } from '../utils/response.util';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:3000/auth';

    currentUser = signal<User | null>(this.getUserFromStorage());
    isAuthenticated = signal<boolean>(!!this.getToken());

    constructor(private http: HttpClient) { }

    login(credentials: any): Observable<AuthResponse> {
        return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/login`, credentials).pipe(
            extractData(),
            tap(response => this.handleAuth(response))
        );
    }

    register(userData: any): Observable<AuthResponse> {
        return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/register`, userData).pipe(
            extractData(),
            tap(response => this.handleAuth(response))
        );
    }

    logout(): void {
        localStorage.removeItem('cepex_token');
        localStorage.removeItem('cepex_user');
        this.currentUser.set(null);
        this.isAuthenticated.set(false);
    }

    private handleAuth(response: AuthResponse): void {
        localStorage.setItem('cepex_token', response.access_token);
        localStorage.setItem('cepex_user', JSON.stringify(response.user));
        this.currentUser.set(response.user);
        this.isAuthenticated.set(true);
    }

    getToken(): string | null {
        return localStorage.getItem('cepex_token');
    }

    private getUserFromStorage(): User | null {
        const user = localStorage.getItem('cepex_user');
        return user ? JSON.parse(user) : null;
    }
}
