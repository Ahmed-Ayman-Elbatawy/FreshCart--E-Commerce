import { Component, DestroyRef, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { CardComponent } from '../../../../shared/ui/card/card.component';
import { ShopService } from '../../../../core/services/shop.service';
import { Product } from '../../../../core/models/product.interface';
import { NgxPaginationModule } from 'ngx-pagination';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BrandService } from '../../../brands/services/brand.service';
import { Brand } from '../../../brands/models/brand.interface';
import { Category } from '../../../categories/models/category.interface';
import { CategoriesService } from '../../../categories/services/categories.service';
import { WishlistService } from '../../../wishlist/services/wishlist.service';
import { Wishlist } from '../../../wishlist/models/wishlist.interface';
import { isPlatformBrowser } from '@angular/common';

@Component({
  imports: [CardComponent, NgxPaginationModule, RouterLink],
  selector: 'app-shop',
  styleUrl: './shop.component.css',
  templateUrl: './shop.component.html',
})
export class ShopComponent implements OnInit {
  private readonly shopService = inject(ShopService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly brandService = inject(BrandService);
  private readonly categoriesService = inject(CategoriesService);
  private readonly wishlistService = inject(WishlistService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  brandId = signal<string | null>(null);
  brandData = signal<Brand | null>(null);

  categoryData = signal<Category | null>(null);
  categoryId = signal<string | null>(null);
  subCategoryId = signal<string | null>(null);

  allProducts = signal<Product[]>([]);
  currentPage = signal(1);
  pageSize = signal(20);
  totalItems = signal(0);
  wishlistIds = signal<string[]>([]);

  searchQuery = signal<string | null>(null);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.activatedRoute.queryParamMap
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((params) => {
          const brand = params.get('brand');
          const category = params.get('category');
          const subcategory = params.get('subcategory');
          const search = params.get('search')?.trim() || null;

          this.brandId.set(brand);
          this.categoryId.set(category);
          this.subCategoryId.set(subcategory);
          this.searchQuery.set(search);
          this.currentPage.set(1);

          if (brand) {
            this.getBrandData(brand);
          } else {
            this.brandData.set(null);
          }

          if (category) {
            this.getCategoryData(category);
          } else if (!subcategory) {
            this.categoryData.set(null);
          }

          if (subcategory) {
            this.getSubCategoryData(subcategory);
          } else if (!category) {
            this.categoryData.set(null);
          }

          this.getAllProductsData(1, brand, category, subcategory, search);

          if (localStorage.getItem('EC-token')) {
            this.getWishlistData();
          }
        });
    }
  }

  getAllProductsData(
    page: number = 1,
    brandId: string | null = null,
    categoryId: string | null = null,
    subCategoryId: string | null = null,
    search: string | null = null,
  ): void {
    this.shopService
      .getAllProducts(page, 20, brandId, categoryId, subCategoryId, search)
      .subscribe({
        next: (res) => {
          console.log(res);
          const products = res?.data ?? res?.products ?? [];
          this.allProducts.set(products);
          this.totalItems.set(res?.results ?? products.length);
          this.pageSize.set(res?.metadata?.limit ?? 20);
          this.currentPage.set(res?.metadata?.currentPage ?? 1);
        },
        error: (err) => {
          console.error(err);
          this.allProducts.set([]);
          this.totalItems.set(0);
        },
      });
  }

  getBrandData(brandId: string): void {
    if (brandId) {
      this.brandService.getSpecificBrands(brandId).subscribe({
        next: (res) => {
          console.log(res);
          this.brandData.set(res.data);
        },
      });
    } else {
      this.brandData.set(null);
    }
  }

  getCategoryData(categoryId: string): void {
    if (categoryId) {
      this.categoriesService.getSpecificCategory(categoryId).subscribe({
        next: (res) => {
          console.log(res);
          this.categoryData.set(res.data);
        },
      });
    } else {
      this.categoryData.set(null);
    }
  }

  getSubCategoryData(subCategoryId: string): void {
    if (subCategoryId) {
      this.categoriesService.getSpecificSubcategory(subCategoryId).subscribe({
        next: (res) => {
          console.log(res);
          this.categoryData.set(res.data);
        },
      });
    } else {
      this.categoryData.set(null);
    }
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.getAllProductsData(
      page,
      this.brandId(),
      this.categoryId(),
      this.subCategoryId(),
      this.searchQuery(),
    );
  }

  clearSearch(): void {
    this.searchQuery.set(null);
    this.router.navigate([], {
      relativeTo: this.activatedRoute,
      queryParams: { search: null },
      queryParamsHandling: 'merge',
    });
  }

  clearFilters(): void {
    this.brandData.set(null);
    this.categoryData.set(null);
    this.searchQuery.set(null);
    this.currentPage.set(1);
    this.router.navigate(['/shop']).then(() => this.getAllProductsData());
  }

  getWishlistData(): void {
    this.wishlistService.getWishList().subscribe({
      next: (res) => {
        console.log(res);
        this.wishlistIds.set(res.data.map((item: Wishlist) => item._id));
      },
      error: (err) => {
        console.error(err);
      },
    });
  }
}
