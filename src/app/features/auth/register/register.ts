import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Authservice } from '../../../core/services/authservice';

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(Authservice);

  registerForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: this.passwordMatchValidator });


isLoading = signal<boolean>(false);
showPassword = signal<boolean>(false);
showConfirmPassword = signal<boolean>(false);
registerError = signal<string>('');
registerSuccess = signal<boolean>(false);
selectedRole = signal<string>('customer');  // ← ADD THIS


  get name() { return this.registerForm.get('name'); }
  get email() { return this.registerForm.get('email'); }
  get password() { return this.registerForm.get('password'); }
  get confirmPassword() { return this.registerForm.get('confirmPassword'); }

  // Check passwords match
  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      form.get('confirmPassword')?.setErrors({ mismatch: true });
    } else {
      form.get('confirmPassword')?.setErrors(null);
    }
    return null;
  }

  togglePassword(): void {
    this.showPassword.update(v => !v);
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword.update(v => !v);
  }
 
  // ← ADD THIS METHOD
selectRole(role: string): void {
  this.selectedRole.set(role);
}



onSubmit(): void {
  if (this.registerForm.invalid) {
    this.registerForm.markAllAsTouched();
    return;
  }

  this.isLoading.set(true);
  this.registerError.set('');

  const { name, email, password } = this.registerForm.value;
  const role = this.selectedRole();  // ← ADD THIS

  this.authService.register(name, email, password, role).subscribe({
    next: (response) => {
      console.log('Register success!', response);
      this.registerSuccess.set(true);
      setTimeout(() => {
        // ← UPDATED redirect based on role
        if (role === 'admin') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/products']);
        }
      }, 1500);
    },
    error: (error) => {
      console.error('Register error!', error);
      this.registerError.set(
        error.error?.message || 'Registration failed! Please try again.'
      );
      this.isLoading.set(false);
    },
    complete: () => {
      this.isLoading.set(false);
    }
  });
}


  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

}
