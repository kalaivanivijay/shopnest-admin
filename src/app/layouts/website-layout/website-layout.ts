import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './navbar/navbar';
import { Footer } from './footer/footer';
import { ToastContainer } from '../../shared/components/toast-container/toast-container';

@Component({
  selector: 'app-website-layout',
  imports: [CommonModule, RouterOutlet, Navbar, Footer,ToastContainer],
  templateUrl: './website-layout.html',
  styleUrl: './website-layout.scss',
})
export class WebsiteLayout {


}
