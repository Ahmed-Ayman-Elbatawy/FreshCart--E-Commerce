import { isPlatformBrowser } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { SectionTitleComponent } from '../../../../../../shared/ui/section-title/section-title.component';
import { ShopService } from '../../../../../../core/services/shop.service';
import { Product } from '../../../../../../core/models/product.interface';
import { CardComponent } from '../../../../../../shared/ui/card/card.component';
import { NgxPaginationModule } from 'ngx-pagination';
import { Wishlist } from '../../../../../wishlist/models/wishlist.interface';
import { WishlistService } from './../../../../../wishlist/services/wishlist.service';

@Component({
  imports: [SectionTitleComponent, CardComponent, NgxPaginationModule],
  selector: 'app-product-section',
  styleUrl: './product-section.component.css',
  templateUrl: './product-section.component.html',
})
export class ProductSectionComponent implements OnInit {
  private readonly shopService = inject(ShopService);
  private readonly wishlistService = inject(WishlistService);
  private readonly platformId = inject(PLATFORM_ID);

  allProducts = signal<Product[]>([]);
  currentPage = signal(1);
  wishlistIds = signal<string[]>([]);

  ngOnInit(): void {
    this.getAllProductsData();

    if (isPlatformBrowser(this.platformId) && localStorage.getItem('EC-token')) {
      this.getWishlistData();
    }
  }

  getAllProductsData(): void {
    this.shopService.getAllProducts().subscribe({
      next: (res) => {
        console.log(res.data);
        this.allProducts.set(res.data);
      },
    });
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
}
