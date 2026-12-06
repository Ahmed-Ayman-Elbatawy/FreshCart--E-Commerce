import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Cart } from '../../models/cart.interface';
import { CartService } from './services/cart.service';
import { Component, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-cart',
  styleUrl: './cart.component.css',
  templateUrl: './cart.component.html',
})
export class CartComponent implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  cartDetails = signal<Cart | null>(null);

  protected readonly promoControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });

  protected readonly promoStatus = signal<'idle' | 'loading' | 'success' | 'error'>('idle');
  protected readonly promoMessage = signal('');

  ngOnInit(): void {
    this.getCartData();
    this.verifyToken();
  }

  getCartData(): void {
    if (localStorage.getItem('EC-token')) {
      this.cartService.getLoggedUserCart().subscribe({
        next: (res) => {
          console.log(res.data);
          if (res.data.products.length > 0) {
            this.cartDetails.set(res.data);
          }
        },
      });
    } else {
      const saved = localStorage.getItem('cart');
      if (saved) {
        const list: any[] = JSON.parse(saved);

        this.cartDetails.set({
          _id: 'guest',
          cartOwner: '',
          createdAt: '',
          updatedAt: '',
          __v: 0,
          products: list.map((p) => ({
            _id: p._id ?? p.id,
            count: p.count ?? 1,
            price: p.price,
            product: p,
          })),
          totalCartPrice: list.reduce((sum, p) => sum + p.price * (p.count ?? 1), 0),
        });

        this.cartService.cartCount.set(this.cartDetails()!.products.length);
      }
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

  deleteItem(id: string): void {
    if (localStorage.getItem('EC-token')) {
      this.cartService.removeSpecificCartItem(id).subscribe({
        next: (res) => {
          console.log(res);
          this.cartDetails.set(res.data);
        },
      });
    } else {
      const saved = localStorage.getItem('cart');
      if (!saved) return;

      const list: any[] = JSON.parse(saved);
      const updated = list.filter((p) => (p._id ?? p.id) !== id);

      localStorage.setItem('cart', JSON.stringify(updated));

      this.cartDetails.update((cart) => {
        if (!cart) return cart;
        const products = cart.products.filter((p) => p.product._id !== id);
        return {
          ...cart,
          products,
          totalCartPrice: products.reduce((sum, p) => sum + p.price * p.count, 0),
        };
      });
      this.cartService.cartCount.set(this.cartDetails()!.products.length);
    }
  }

  updateItem(id: string, count: number): void {
    this.cartService.updateCartProduct(id, count).subscribe({
      next: (res) => {
        console.log(res);
        this.cartDetails.set(res.data);
      },
    });
  }

  applyPromoCode(e: Event): void {
    e.preventDefault();

    const code = this.promoControl.value.trim().toUpperCase();

    if (!code) {
      this.promoControl.markAsTouched();
      return;
    }

    this.promoStatus.set('loading');
    console.log(code);

    this.cartService.applyCouponToCart(code).subscribe({
      next: (res) => {
        this.promoStatus.set('success');
        this.promoMessage.set('Code applied!');
        console.log(res);
        this.cartDetails.set(res.data);
      },
    });
  }

  clearCart(): void {
    this.cartService.clearUserCart().subscribe({
      next: (res) => {
        this.cartDetails.set(null);
      },
    });
  }

  protected readonly confirmState = signal<{
    kind: 'item' | 'clear';
    id: string;
    title: string;
  } | null>(null);

  private readonly confirmDialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('confirmDialog');

  askDeleteItem(id: string, title: string): void {
    this.confirmState.set({ kind: 'item', id, title });
    this.confirmDialog().nativeElement.showModal();
  }

  askClearCart(): void {
    this.confirmState.set({ kind: 'clear', id: '', title: '' });
    this.confirmDialog().nativeElement.showModal();
  }

  cancelConfirm(): void {
    this.confirmDialog().nativeElement.close();
  }

  confirmAction(): void {
    const state = this.confirmState();
    if (state?.kind === 'item') {
      this.deleteItem(state.id);
    } else if (state?.kind === 'clear') {
      this.clearCart();
    }
    this.confirmDialog().nativeElement.close();
  }

  onDialogClosed(): void {
    this.confirmState.set(null);
  }
}
