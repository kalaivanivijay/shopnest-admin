// src/app/core/guards/permission.guard.ts
// Protects Angular routes based on permissions
// Usage in routes:
//   canActivate: [permissionGuard('users', 'view')]
//   canActivate: [permissionGuard('products', 'delete')]

import { inject }          from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Authservice }     from '../services/authservice';

export const permissionGuard = (
  module: string,
  action: string,
): CanActivateFn => {
  return () => {
    const authService = inject(Authservice);
    const router      = inject(Router);

    // Not logged in → go to login
    if (!authService.isLoggedIn()) {
      router.navigate(['/auth/login']);
      return false;
    }

    // Check permission
    if (!authService.hasPermission(module, action)) {
      // No permission → go to dashboard
      router.navigate(['/admin/dashboard']);
      return false;
    }

    return true;
  };
};


// ── Auth guard — just checks if logged in ────────────────────────────────────
// Usage:  canActivate: [authGuard]
export const authGuard: CanActivateFn = () => {
  const authService = inject(Authservice);
  const router      = inject(Router);

  if (!authService.isLoggedIn()) {
    router.navigate(['/auth/login']);
    return false;
  }
  return true;
};