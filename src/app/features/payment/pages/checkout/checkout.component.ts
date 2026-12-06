import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../cart/pages/cart/services/cart.service';
import { Cart } from '../../../cart/models/cart.interface';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-checkout',
  styleUrl: './checkout.component.css',
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  cartDetails = signal<Cart | null>(null);

  flag = signal('cash');

  private readonly formBuilder = inject(FormBuilder);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  checkoutForm = this.formBuilder.group({
    shippingAddress: this.formBuilder.group({
      details: ['', [Validators.required, Validators.minLength(10)]],
      phone: ['', [Validators.required, Validators.pattern(/^01[0125][0-9]{8}$/)]],
      city: ['', [Validators.required, Validators.minLength(2)]],
      postalCode: [''],
    }),
  });

  ngOnInit(): void {
    this.getCartData();
  }

  getCartData(): void {
    this.cartService.getLoggedUserCart().subscribe({
      next: (res) => {
        console.log(res.data);
        if (res.data.products.length > 0) {
          this.cartDetails.set(res.data);
        }
      },
    });
  }

  submitOrder(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    if (!this.cartDetails()) return;

    if (this.flag() === 'cash') {
      this.cartService.createCashOrder(this.cartDetails()!._id, this.checkoutForm.value).subscribe({
        next: (res) => {
          console.log(res);
          if (res.status === 'success') {
            this.router.navigate(['/allorders']);
          }
        },
      });
    } else {
      this.cartService
        .createCheckoutSession(this.cartDetails()!._id, this.checkoutForm.value)
        .subscribe({
          next: (res) => {
            console.log(res);
            window.open(res.session.url, '_self')?.focus();
          },
        });
    }
  }
}
