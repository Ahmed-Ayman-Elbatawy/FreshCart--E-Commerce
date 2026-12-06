import { Product } from './../../../../core/models/product.interface';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, inject, input, OnInit, output, PLATFORM_ID, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ShopService } from '../../../../core/services/shop.service';
import { CartService } from '../../../cart/pages/cart/services/cart.service';
import { WishlistService } from '../../../wishlist/services/wishlist.service';
import { Wishlist } from '../../../wishlist/models/wishlist.interface';
import { Review } from '../../models/review.interface';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  imports: [RouterLink, ReactiveFormsModule, DatePipe],
  selector: 'app-shop-details',
  styleUrl: './shop-details.component.css',
  templateUrl: './shop-details.component.html',
})
export class ShopDetailsComponent implements OnInit {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly shopService = inject(ShopService);
  private readonly cartService = inject(CartService);
  private readonly wishlistService = inject(WishlistService);
  private readonly toastrService = inject(ToastrService);
  private readonly platformId = inject(PLATFORM_ID);

  product = signal<Product>({} as Product);
  wishlistIds = signal<string[]>([]);
  wishlistChanged = output<void>();

  allReview = signal<Review[]>([]);

  editingReviewId = signal<string | null>(null);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.getWishlistData();
      this.getId();
    }
  }

  getWishlistData(): void {
    this.wishlistService.getWishList().subscribe({
      next: (res) => {
        console.log(res);
        this.wishlistIds.set((res?.data ?? []).map((item: Wishlist) => item._id));
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  getId(): void {
    this.activatedRoute.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.getProductDetails(id);
        this.getAllReviewForProduct(id);
      }
    });
  }

  getProductDetails(productId: string): void {
    this.shopService.getSingleProducts(productId).subscribe({
      next: (res) => {
        console.log(res);
        this.product.set(res.data);
        this.allReview.set(res.data.reviews);
      },
    });
  }

  isInWishlist(productId: string | undefined): boolean {
    if (!productId) {
      return false;
    }
    return this.wishlistIds().includes(productId);
  }

  updateItem(id: string, count: number): void {
    this.cartService.updateCartProduct(id, count).subscribe({
      next: (res) => {
        console.log(res);
        this.cartService.cartCount.set(res.numOfCartItems);
      },
    });
  }

  addProduct(productId: string): void {
    if (isPlatformBrowser(this.platformId) && localStorage.getItem('EC-token')) {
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
      this.toastrService.warning('Please login first to add products to cart.', 'FreshCart');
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
    if (!productId) {
      return;
    }

    if (this.isInWishlist(productId)) {
      this.wishlistIds.update((ids) => ids.filter((id) => id !== productId));
      this.wishlistService.wishListCount.set(this.wishlistIds().length);
      this.removeFromWishList(productId);
    } else {
      this.wishlistIds.update((ids) => (ids.includes(productId) ? ids : [...ids, productId]));
      this.wishlistService.wishListCount.set(this.wishlistIds().length);
      this.addTowishList(productId);
    }
  }

  private readonly fb = inject(FormBuilder);
  showReviewForm = signal(false);

  reviewForm = this.fb.nonNullable.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    review: ['', [Validators.required, Validators.minLength(3)]],
  });

  toggleReviewForm(): void {
    this.showReviewForm.update((open) => !open);
  }

  submitReview(): void {
    if (this.reviewForm.invalid) {
      this.reviewForm.markAllAsTouched();
      return;
    }

    if (!localStorage.getItem('EC-token')) {
      return;
    }

    const productId = this.product()._id;

    this.shopService.writeReview(productId, this.reviewForm.value).subscribe({
      next: (res) => {
        console.log(res);
        this.toastrService.success('Review added successfully', 'FreshCart');
        this.getAllReviewForProduct(productId);
      },
      error: (res) => {
        console.log(res);
      },
    });

    this.reviewForm.reset({ rating: 5, review: '' });
    this.showReviewForm.set(false);
  }
  getAllReviewForProduct(productId: string): void {
    this.shopService.getReviewsForProduct(productId).subscribe({
      next: (res) => {
        console.log(res);
        this.allReview.set(res.data);
      },
      error: (res) => {
        console.log(res);
      },
    });
  }

  editReviewForm = this.fb.nonNullable.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    review: ['', [Validators.required, Validators.minLength(3)]],
  });

  isOwner(item: Review): boolean {
    const uid = localStorage.getItem('EC-UserId');
    return !!uid && item.user?._id === uid;
  }

  startEditReview(item: Review): void {
    this.editingReviewId.set(item._id);
    this.editReviewForm.setValue({
      rating: item.rating,
      review: item.review,
    });
  }

  cancelEditReview(): void {
    this.editingReviewId.set(null);
    this.editReviewForm.reset();
  }

  saveEditReview(reviewId: string): void {
    if (this.editReviewForm.invalid) {
      this.editReviewForm.markAllAsTouched();
      return;
    }

    this.shopService.updateReviewsForProduct(reviewId, this.editReviewForm.value).subscribe({
      next: (res) => {
        this.getAllReviewForProduct(this.product()._id);
        this.toastrService.info('Review deleted', 'FreshCart');
      },
    });
    this.editingReviewId.set(null);
  }

  deleteReview(reviewId: string): void {
    this.shopService.deleteReviewsForProduct(reviewId).subscribe({
      next: (res) => {
        this.getAllReviewForProduct(this.product()._id);
        this.toastrService.info('Review deleted', 'FreshCart');
      },
    });
  }
}
