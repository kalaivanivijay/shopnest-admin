// src/app/models/user.model.ts

export type UserRole   = 'Admin' | 'Manager' | 'Customer';
export type UserStatus = 'active' | 'inactive' | 'suspended';

// ── Permissions map — comes from login response ───────────────────────────────
// Example: { products: ['view','create','edit','delete'], orders: ['view'] }
export type PermissionsMap = Record<string, string[]>;

// ── AuthUser — stored in localStorage after login ─────────────────────────────
export interface AuthUser {
  id:          number;
  name:        string;
  email:       string;
  role:        string;
  token:       string;
  permissions: PermissionsMap;  // ✅ NEW — stores all permissions from backend
}

// ── Full User object — from /users API ───────────────────────────────────────
export interface User {
  id:        number;
  name:      string;
  email:     string;
  roleId?:   number;
  role?:     { id: number; name: string };
  createdAt: string;
  updatedAt: string;
}

// ── DTOs ─────────────────────────────────────────────────────────────────────
export interface CreateUserDto {
  name:     string;
  email:    string;
  password: string;
  roleId?:  number;
}

export interface UpdateUserDto {
  name?:   string;
  email?:  string;
  roleId?: number;
}

// ── API response types ────────────────────────────────────────────────────────
export interface UserListResponse {
  data:       User[];
  total:      number;
  page:       number;
  limit:      number;
  totalPages: number;
}

export interface UserFilters {
  search?: string;
  role?:   string;
  page?:   number;
  limit?:  number;
}