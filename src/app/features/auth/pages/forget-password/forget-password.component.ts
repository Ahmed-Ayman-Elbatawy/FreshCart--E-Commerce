import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-forget-password',
  styleUrl: './forget-password.component.css',
  templateUrl: './forget-password.component.html',
})
export class ForgetPasswordComponent {
  step = signal(3);

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  email = new FormControl('', [Validators.required]);
  code = new FormControl('', [Validators.required]);
  newPassword = new FormControl('', [Validators.required]);

  emailSubmit(e: Event): void {
    e.preventDefault();
    if (this.email.valid) {
      const data = { email: this.email.value };
      this.authService.forgotPasswords(data).subscribe({
        next: (res) => {
          console.log(res);

          if (res.statusMsg === 'success') {
            this.step.set(2);
          }
        },
      });
    }
  }

  submitCode(e: Event): void {
    e.preventDefault();
    if (this.code.valid) {
      const data = { resetCode: this.code.value };
      this.authService.verifyResetCode(data).subscribe({
        next: (res) => {
          console.log(res);

          if (res.status === 'success') {
            this.step.set(3);
          }
        },
      });
    }
  }

  submitNewPassword(e: Event): void {
    e.preventDefault();
    if (this.newPassword.valid) {
      const data = {
        email: 'jirejif460@dsmspaces.com',
        newPassword: this.newPassword.value,
      };

      this.authService.resetPassword(data).subscribe({
        next: (res) => {
          console.log(res);
          if (res) {
            this.router.navigate(['/login']);
          }
        },
      });
    }
  }
}
