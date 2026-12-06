import { isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Wishlist } from '../../models/wishlist.interface';
import { WishlistService } from '../../services/wishlist.service';
import { CartService } from '../../../cart/pages/cart/services/cart.service';

@Component({
  imports: [RouterLink],
  selector: 'app-wishlist',
  styleUrl: './wishlist.component.css',
  templateUrl: './wishlist.component.html',
})
export class WishlistComponent implements OnInit {
  private readonly wishlistService = inject(WishlistService);
  private readonly cartService = inject(CartService);
  private readonly toastr = inject(ToastrService);
  private readonly platformId = inject(PLATFORM_ID);

  allWishlist = signal<Wishlist[] | null>(null);
  removingId = signal<string | null>(null);
  addingCartId = signal<string | null>(null);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.getWishlistData();
    }
  }

  getWishlistData(): void {
    this.wishlistService.getWishList().subscribe({
      next: (res) => {
        console.log(res);
        this.allWishlist.set(res.data);
      },
      error: (err) => {
        console.error(err);
        this.allWishlist.set([]);
      },
    });
  }

  removeFromWishlist(productId: string): void {
    if (isPlatformBrowser(this.platformId)) {
      this.removingId.set(productId);

      this.wishlistService.remove(productId).subscribe({
        next: (res) => {
          console.log(res);
          this.removingId.set(null);
          this.toastr.success(res?.message || 'Removed from wishlist.');
          this.getWishlistData();
        },
        error: (err) => {
          console.error(err);
          this.removingId.set(null);
          this.toastr.error(err?.error?.message || 'Failed to remove item.');
        },
      });
    }
  }

  addToCart(productId: string): void {
    if (isPlatformBrowser(this.platformId)) {
      this.addingCartId.set(productId);

      this.cartService.addProductToCart(productId).subscribe({
        next: (res) => {
          console.log(res);
          this.addingCartId.set(null);
          this.toastr.success(res?.message || 'Added to cart.');
        },
        error: (err) => {
          console.error(err);
          this.addingCartId.set(null);
          this.toastr.error(err?.error?.message || 'Failed to add to cart.');
        },
      });
    }
  }
}
