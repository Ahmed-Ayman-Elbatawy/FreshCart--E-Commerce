import { Product } from './../../../core/models/product.interface';
import { Component, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../features/cart/pages/cart/services/cart.service';
import { ToastrService } from 'ngx-toastr';
import { DecimalPipe, NgClass } from '@angular/common';
import { WishlistService } from '../../../features/wishlist/services/wishlist.service';

@Component({
  imports: [DecimalPipe, RouterLink, NgClass],
  selector: 'app-card',
  styleUrl: './card.component.css',
  templateUrl: './card.component.html',
})
export class CardComponent {
  wishlistIds = input.required<string[]>();
  product = input.required<Product>();
  productList: Product[] = [];
  wishlistChanged = output<void>();

  isInWishlist(productId: string): boolean {
    return this.wishlistIds().includes(productId);
  }

  private readonly cartService = inject(CartService);
  private readonly wishlistService = inject(WishlistService);
  private readonly toastrService = inject(ToastrService);

  addProduct(productId: string): void {
    if (localStorage.getItem('EC-token')) {
      this.cartService.addProductToCart(productId).subscribe({
        next: (res) => {
          console.log(res);
          if (res.status === 'success') {
            this.toastrService.success(res.message, 'FreshCart', {
              closeButton: true,
              progressBar: true,
            });

            this.cartService.cartCount.set(res.numOfCartItems);
          }
        },
      });
    } else {
      const saved = localStorage.getItem('cart');
      const list = saved ? JSON.parse(saved) : [];

      list.push(this.product());
      localStorage.setItem('cart', JSON.stringify(list));
      this.cartService.cartCount.set(list.length);
    }
  }

  addTowishList(productId: string): void {
    this.wishlistService.add(productId).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          this.toastrService.success('Added to wishlist', 'FreshCart');
          this.wishlistChanged.emit();
          this.wishlistService.wishListCount.set(res.data.length);
        }
      },
    });
  }

  removeFromWishList(productId: string): void {
    this.wishlistService.remove(productId).subscribe({
      next: (res) => {
        if (res.status === 'success') {
          this.toastrService.info('Removed from wishlist', 'FreshCart');
          this.wishlistChanged.emit();
          this.wishlistService.wishListCount.set(res.data.length);
        }
      },
    });
  }

  toggleWishlist(productId: string): void {
    if (this.isInWishlist(productId)) {
      this.removeFromWishList(productId);
    } else {
      this.addTowishList(productId);
    }
  }
}
