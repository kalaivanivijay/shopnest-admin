// src/app/core/services/user.service.ts
// Handles all API calls to /users backend routes
// Every call automatically includes JWT token via auth interceptor

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  User,
  CreateUserDto,
  UpdateUserDto,
  UserFilters,
} from '../../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http   = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/users';

  // ── GET ALL users ─────────────────────────────────────────────────────────
  getUsers(filters: UserFilters = {}): Observable<User[]> {
    let params = new HttpParams();
    if (filters.search) params = params.set('search', filters.search);
    if (filters.role)   params = params.set('role',   filters.role);
    if (filters.page)   params = params.set('page',   filters.page.toString());
    if (filters.limit)  params = params.set('limit',  filters.limit.toString());
    return this.http.get<User[]>(this.apiUrl, { params });
  }

  // ── GET ONE user ──────────────────────────────────────────────────────────
  getUserById(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${id}`);
  }

  // ── CREATE user ───────────────────────────────────────────────────────────
  createUser(dto: CreateUserDto): Observable<User> {
    return this.http.post<User>(this.apiUrl, dto);
  }

  // ── UPDATE user ───────────────────────────────────────────────────────────
  updateUser(id: number, dto: UpdateUserDto): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/${id}`, dto);
  }

  // ── DELETE user ───────────────────────────────────────────────────────────
  deleteUser(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  // ── GET ALL roles — for dropdown in user form ─────────────────────────────
  getRoles(): Observable<{ id: number; name: string }[]> {
    return this.http.get<{ id: number; name: string }[]>(`${this.apiUrl}/roles`);
  }
}
