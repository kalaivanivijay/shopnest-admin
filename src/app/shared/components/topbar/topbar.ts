import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Output } from '@angular/core';
import { Authservice } from '../../../core/services/authservice';
import { Router } from '@angular/router';

@Component({
  selector: 'app-topbar',
  imports: [CommonModule],
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
})
export class Topbar {
  // @Output() toggleSidebar = new EventEmitter<void>();

  // private authService = inject(Authservice);
  // private router = inject(Router);

  // onToggle() {
  //   this.toggleSidebar.emit();
  // }

  // onLogout() {
  //   this.authService.logout();
  //   this.router.navigate(['/auth/login']);
  // }

 private authService = inject(Authservice);

  get currentUser() {
    return this.authService.currentUser();
  }



}
