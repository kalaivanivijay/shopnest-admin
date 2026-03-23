import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Authservice } from '../../../core/services/authservice';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(Authservice);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  isLoading = signal<boolean>(false);
  showPassword = signal<boolean>(false);
  loginError = signal<string>('');
  rememberMe = signal<boolean>(false);        // ← ADD THIS

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  toggleRememberMe(): void {                  // ← ADD THIS
  this.rememberMe.update(v => !v);
}
 onSubmit(): void {

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.loginError.set('');

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({

      next: (response) => {
        console.log('Login success!', response);

        // ✅ Success Alert
        alert('Login successfully');

        this.router.navigate(['/admin/dashboard']);
      },

      error: (error) => {
        console.error('Login error!', error);

        // ❌ Failure Alert
        alert('Login failed. Please check email or password.');

        this.loginError.set(
          error.error?.message || 'Invalid email or password!'
        );

        this.isLoading.set(false);
      },

      complete: () => {
        this.isLoading.set(false);
      }
    });
  }

  goToRegister(): void {
    this.router.navigate(['/auth/register']);
  }
 

}
