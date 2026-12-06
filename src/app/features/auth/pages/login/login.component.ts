import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../../cart/pages/cart/services/cart.service';
import { WishlistService } from '../../../wishlist/services/wishlist.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cartService = inject(CartService);
  private readonly WishlistService = inject(WishlistService);
  private readonly toastrService = inject(ToastrService);

  msgText = signal('');

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: [
      '',
      [
        Validators.required,
        Validators.pattern(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/),
      ],
    ],
  });

  getCartCount(): void {
    this.cartService.getLoggedUserCart().subscribe({
      next: (res) => {
        console.log(res);
        this.cartService.cartCount.set(res.numOfCartItems);
      },
    });
  }

  getWishListCount(): void {
    this.WishlistService.getWishList().subscribe({
      next: (res) => {
        this.WishlistService.wishListCount.set(res.count);
      },
    });
  }

  submitForm(): void {
    if (this.loginForm.valid) {
      this.authService.signIn(this.loginForm.value).subscribe({
        next: (res) => {
          console.log(res);
          if (res.message === 'success') {
            localStorage.setItem('EC-token', res.token);
            localStorage.setItem('EC-User', JSON.stringify(res.user));
            this.authService.user.set(res.user);
            this.router.navigate(['/home']);
            this.authService.isLogged.set(true);
            this.getCartCount();
            this.getWishListCount();
            this.verifyToken();
            this.toastrService.success('Logged Successfully.');
          }
        },
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }

  verifyToken(): void {
    this.authService.verifyToken().subscribe({
      next: (res) => {
        if (res.message === 'verified') {
          localStorage.setItem('EC-UserId', res.decoded.id);
        }
      },
    });
  }
}
