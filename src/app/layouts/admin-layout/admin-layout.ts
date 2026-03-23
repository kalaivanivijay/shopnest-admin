import { Component, HostListener, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Sidebar } from '../../shared/sidebar/sidebar';
import { ToastContainer } from '../../shared/components/toast-container/toast-container';

import { CommonModule } from '@angular/common';
import { Topbar } from '../../shared/components/topbar/topbar';


@Component({
  selector: 'app-admin-layout',
    standalone: true,
  imports: [RouterOutlet, Sidebar, Topbar, ToastContainer,CommonModule],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.scss',
})
export class AdminLayout {
sidebarOpen = signal<boolean>(false);
  sidebarCollapsed = signal<boolean>(false);
  isMobile = signal<boolean>(window.innerWidth < 768);

  @HostListener('window:resize')
  onResize() {
    this.isMobile.set(window.innerWidth < 768);
    if (window.innerWidth >= 768) {
      this.sidebarOpen.set(false);
    }
  }


toggleSidebar() {
  if (this.isMobile()) {
    this.sidebarOpen.update(v => !v);
  } else {
    this.sidebarCollapsed.update(v => !v);
  }
}

 
   closeSidebar() {
    this.sidebarOpen.set(false);
  }

}
