// src/app/core/services/authservice.ts
// KEY CHANGE: now saves permissions from login response
// and exposes hasPermission() helper used by sidebar + guards

import { Injectable, signal, computed } from '@angular/core';
import { Router }      from '@angular/router';
import { HttpClient }  from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthUser, PermissionsMap } from '../../models/user.model';

@Injectable({ providedIn: 'root' })
export class Authservice {
  private apiUrl = 'http://localhost:3000/auth';

  private currentUserSignal = signal<AuthUser | null>(null);
  currentUser = this.currentUserSignal.asReadonly();

  constructor(
    private http:   HttpClient,
    private router: Router,
  ) {
    this.loadUserFromStorage();
  }

  // ── REGISTER ──────────────────────────────────────────────────────────────
  register(name: string, email: string, password: string, role: string = 'Customer'): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, { name, email, password, role }).pipe(
      tap((response: any) => this.saveUserToStorage(response)),
    );
  }

  // ── LOGIN ─────────────────────────────────────────────────────────────────
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((response: any) => this.saveUserToStorage(response)),
    );
  }

  // ── LOGOUT ────────────────────────────────────────────────────────────────
  logout(): void {
    this.currentUserSignal.set(null);
    localStorage.removeItem('shopnest_user');
    localStorage.removeItem('shopnest_token');
    this.router.navigate(['/auth/login']);
  }

  // ── CHECK LOGIN ───────────────────────────────────────────────────────────
  isLoggedIn(): boolean {
    return !!localStorage.getItem('shopnest_token');
  }

  // ── GET TOKEN ─────────────────────────────────────────────────────────────
  getToken(): string | null {
    return localStorage.getItem('shopnest_token');
  }

  // ── GET CURRENT USER ──────────────────────────────────────────────────────
  getCurrentUser(): AuthUser | null {
    return this.currentUserSignal();
  }

  // ── GET PERMISSIONS ───────────────────────────────────────────────────────
  getPermissions(): PermissionsMap {
    return this.currentUserSignal()?.permissions ?? {};
  }

  // ── HAS PERMISSION ────────────────────────────────────────────────────────
  // Usage: authService.hasPermission('products', 'delete')
  // Returns true if current user's role has that permission
  hasPermission(module: string, action: string): boolean {
    const permissions = this.getPermissions();
    console.log(permissions)
    return permissions[module]?.includes(action) ?? false;
  }

  // ── CAN VIEW module ───────────────────────────────────────────────────────
  // Usage: authService.canView('products')
  canView(module: string):   boolean { return this.hasPermission(module, 'view');   }
  canCreate(module: string): boolean { return this.hasPermission(module, 'create'); }
  canEdit(module: string):   boolean { return this.hasPermission(module, 'edit');   }
  canDelete(module: string): boolean { return this.hasPermission(module, 'delete'); }

  // ── SAVE USER TO STORAGE ──────────────────────────────────────────────────
  private saveUserToStorage(response: any): void {
    const user: AuthUser = {
      id:          response.user.id,
      name:        response.user.name,
      email:       response.user.email,
      role:        response.user.role,
      token:       response.access_token,
      permissions: response.user.permissions ?? {},  // ✅ save permissions
    };
    this.currentUserSignal.set(user);
    localStorage.setItem('shopnest_user', JSON.stringify(user));
    localStorage.setItem('shopnest_token', response.access_token);
  }

  // ── LOAD USER FROM STORAGE ────────────────────────────────────────────────
  private loadUserFromStorage(): void {
    const userData = localStorage.getItem('shopnest_user');
    if (userData) {
      this.currentUserSignal.set(JSON.parse(userData));
    }
  }
}