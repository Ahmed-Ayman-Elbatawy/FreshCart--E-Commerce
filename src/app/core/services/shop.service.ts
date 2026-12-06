import { Product } from './../models/product.interface';
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Service()
export class ShopService {
  private readonly httpClient = inject(HttpClient);

  getAllProducts(
    pageNumber: number = 1,
    limit: number = 20,
    brandId: string | null = null,
    categoryId: string | null = null,
    subCategoryId: string | null = null,
    searchQuery: string | null = null,
  ): Observable<any> {
    if (searchQuery && searchQuery.trim()) {
      return this.httpClient.get(environment.baseUrlV1 + `products?search?q=${searchQuery.trim()}`);
    }

    let url = environment.baseUrlV1 + `products?page=${pageNumber}&limit=${limit}`;
    if (brandId) {
      url += `&brand=${brandId}`;
    } else if (categoryId) {
      url += `&category=${categoryId}`;
    } else if (subCategoryId) {
      url += `&subcategory=${subCategoryId}`;
    }
    return this.httpClient.get(url);
  }

  getSingleProducts(productId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `products/${productId}`);
  }

  writeReview(productId: string, data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrlV1 + `products/${productId}/reviews`, data);
  }

  getReviewsForProduct(productId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `products/${productId}/reviews`);
  }
  deleteReviewsForProduct(reviewId: string): Observable<any> {
    return this.httpClient.delete(environment.baseUrlV1 + `reviews/${reviewId}`);
  }

  updateReviewsForProduct(reviewId: string, data: object): Observable<any> {
    return this.httpClient.put(environment.baseUrlV1 + `reviews/${reviewId}`, data);
  }
}
