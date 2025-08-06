import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { User, UserRole } from '../../models/user.interface';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  
  template: `
    <header class="main-header">
      <div class="header-content">
        <div class="logo">
          <a routerLink="/">e-commerce</a>
        </div>
        
        <nav class="main-nav">
          <ul>
            <li><a routerLink="/products" routerLinkActive="active">Products</a></li>
            <ng-container *ngIf="currentUser$ | async as user">
              <li><a routerLink="/cart" routerLinkActive="active">Cart</a></li>
              <li><a routerLink="/orders" routerLinkActive="active">Orders</a></li>
              <li *ngIf="isAdmin(user)"><a routerLink="/admin" routerLinkActive="active">Admin Dashboard</a></li>
            </ng-container>
          </ul>
        </nav>

        <div class="auth-section">
          <ng-container *ngIf="currentUser$ | async as user; else loginButton">
            <span class="user-info">Welcome, {{ user.username }}</span>
            <button class="logout-btn" (click)="logout()">Logout</button>
          </ng-container>
          <ng-template #loginButton>
            <a routerLink="/login" class="login-btn">Login</a>
            <a routerLink="/register" class="register-btn">Register</a>
          </ng-template>
        </div>
      </div>
    </header>
  `,

// styleUrl: 'header.component.css'
  styles: [`
    .main-header {
      background: #fff;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      padding: 1rem 2rem;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
    }

    .header-content {
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .logo a {
      font-size: 1.5rem;
      font-weight: bold;
      color: #333;
      text-decoration: none;
    }

    .main-nav ul {
      display: flex;
      gap: 2rem;
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .main-nav a {
      color: #666;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s;
    }

    .main-nav a:hover,
    .main-nav a.active {
      color: #007bff;
    }

    .auth-section {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .user-info {
      color: #666;
      font-weight: 500;
    }

    .login-btn,
    .register-btn,
    .logout-btn {
      padding: 0.5rem 1rem;
      border-radius: 4px;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.2s;
    }

    .login-btn {
      color: #007bff;
      border: 1px solid #007bff;
    }

    .login-btn:hover {
      background: #007bff;
      color: white;
    }

    .register-btn {
      background: #007bff;
      color: white;
      border: 1px solid #007bff;
    }

    .register-btn:hover {
      background: #0056b3;
      border-color: #0056b3;
    }

    .logout-btn {
      background: #dc3545;
      color: white;
      border: none;
      cursor: pointer;
    }

    .logout-btn:hover {
      background: #c82333;
    }
  `]
})
export class HeaderComponent {
  currentUser$: Observable<User | null>;

  constructor(private authService: AuthService) {
    this.currentUser$ = authService.currentUser$;
  }

  logout(): void {
    this.authService.logout();
  }

  isAdmin(user: User): boolean {
    return user.role === UserRole.ADMIN;
  }
}
