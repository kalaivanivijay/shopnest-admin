import { CanActivateFn, Router } from '@angular/router';
import { Authservice } from '../services/authservice';
import { inject } from '@angular/core';

export const loginGuardGuard: CanActivateFn = (route, state) => {


  const authService = inject(Authservice);
  const router = inject(Router);

  if (authService.isLoggedIn()) {
    router.navigate(['/admin/dashboard']);
    return false;
  }

  return true;



};
