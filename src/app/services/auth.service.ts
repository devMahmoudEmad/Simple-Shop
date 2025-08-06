import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { User, UserRole, LoginRequest, RegisterRequest, LoginResponse } from '../models/user.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private readonly STORAGE_KEY = 'currentUser';
  private readonly USERS_URL = 'assets/users.json';

  constructor(private http: HttpClient) {
    const storedUser = localStorage.getItem(this.STORAGE_KEY);
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.get<{ users: User[] }>(this.USERS_URL).pipe(
      map(response => {
        const user = response.users.find(
          u => u.email === credentials.email && u.password === credentials.password
        );
        if (!user) {
          throw new Error('Invalid credentials');
        }

        const loginResponse: LoginResponse = {
          user,
          token: 'mock-jwt-token'
        };

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
        this.currentUserSubject.next(user);
        return loginResponse;
      }),
      catchError(error => {
        console.error('Login error:', error);
        return throwError(() => new Error('Invalid credentials'));
      })
    );
  }

  register(request: RegisterRequest): Observable<LoginResponse> {
    return this.http.get<{ users: User[] }>(this.USERS_URL).pipe(
      map(response => {
        // Check if user already exists
        const existingUser = response.users.find(u => u.email === request.email);
        if (existingUser) {
          throw new Error('User already exists');
        }

        // Create new user
        const newUser: User = {
          id: response.users.length + 1,
          username: request.username,
          email: request.email,
          password: request.password,
          role: request.role || UserRole.USER,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        // In a real application, you would make a POST request to add the user
        // For now, we'll just simulate a successful registration
        const loginResponse: LoginResponse = {
          user: newUser,
          token: 'mock-jwt-token'
        };

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(newUser));
        this.currentUserSubject.next(newUser);
        return loginResponse;
      }),
      catchError(error => {
        console.error('Registration error:', error);
        return throwError(() => error.message || 'Registration failed');
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return this.currentUserValue !== null;
  }

  isAdmin(): boolean {
    return this.currentUserValue?.role === UserRole.ADMIN;
  }

  updateUser(user: Partial<User>): Observable<User> {
    const currentUser = this.currentUserValue;
    if (!currentUser) {
      return throwError(() => new Error('No user logged in'));
    }

    const updatedUser = { ...currentUser, ...user, updatedAt: new Date().toISOString() };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedUser));
    this.currentUserSubject.next(updatedUser);
    return of(updatedUser);
  }
}
