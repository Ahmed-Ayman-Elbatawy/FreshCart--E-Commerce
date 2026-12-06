import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { isPlatformBrowser } from '@angular/common';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-my-account',
  styleUrl: './my-account.component.css',
  templateUrl: './my-account.component.html',
})
export class MyAccountComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly pLATFORM_ID = inject(PLATFORM_ID);

  userId = signal('');
  userRole = signal('');
  userName = signal('');

  profileMsg = signal('');
  profileError = signal('');
  isSavingProfile = signal(false);

  passwordMsg = signal('');
  passwordError = signal('');
  isSavingPassword = signal(false);

  showCurrentPassword = signal(false);
  showNewPassword = signal(false);
  showConfirmPassword = signal(false);

  ngOnInit(): void {
    if (isPlatformBrowser(this.pLATFORM_ID)) {
      this.userId.set(localStorage.getItem('EC-UserId')!);
      this.userRole.set(JSON.parse(localStorage.getItem('EC-User')!).role);
      this.userName.set(JSON.parse(localStorage.getItem('EC-User')!).name);
    }
  }

  profileForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]],
  });

  passwordForm = this.fb.group(
    {
      currentPassword: ['', [Validators.required, Validators.minLength(6)]],
      password: [
        '',
        [
          Validators.required,
          Validators.pattern(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$\%^&*-]).{8,}$/),
        ],
      ],
      rePassword: ['', [Validators.required]],
    },
    { validators: this.confirmPassword },
  );

  confirmPassword(group: AbstractControl): ValidationErrors | null {
    const pass = group.get('password')?.value;
    const rePass = group.get('rePassword')?.value;

    if (!rePass) {
      return null;
    }

    return pass === rePass ? null : { mismatch: true };
  }

  toggleVisibility(field: 'current' | 'new' | 'confirm'): void {
    if (field === 'current') {
      this.showCurrentPassword.update((v) => !v);
    } else if (field === 'new') {
      this.showNewPassword.update((v) => !v);
    } else {
      this.showConfirmPassword.update((v) => !v);
    }
  }

  submitProfile(): void {
    this.profileMsg.set('');
    this.profileError.set('');

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isSavingProfile.set(true);
    this.authService.updateUserData(this.profileForm.value).subscribe({
      next: (res) => {
        console.log(res);
        this.isSavingProfile.set(false);
        this.profileMsg.set(res?.message || 'Profile updated successfully.');
        localStorage.setItem('EC-User', JSON.stringify(res.user));
        this.authService.user.set(res.user);
      },
      error: (err) => {
        console.error(err);
        this.isSavingProfile.set(false);
        this.profileError.set(err?.error?.errors.msg || 'Failed to update profile.');
      },
    });
  }

  submitPassword(): void {
    this.passwordMsg.set('');
    this.passwordError.set('');

    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const { currentPassword, password, rePassword } = this.passwordForm.value;
    this.isSavingPassword.set(true);

    this.authService.updateLoggedUserPass({ currentPassword, password, rePassword }).subscribe({
      next: (res) => {
        console.log(res);
        this.isSavingPassword.set(false);
        this.passwordMsg.set(res?.message || 'Password updated successfully.');
        this.passwordForm.reset();
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error(err);
        this.isSavingPassword.set(false);
        this.passwordError.set(err?.error?.message || 'Failed to update password.');
      },
    });
  }
}
