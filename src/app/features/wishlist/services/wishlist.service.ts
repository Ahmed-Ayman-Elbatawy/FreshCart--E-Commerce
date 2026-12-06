import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Service()
export class WishlistService {
  private readonly httpClient = inject(HttpClient);

  wishListCount = signal<number>(0);

  add(productId: string): Observable<any> {
    return this.httpClient.post(environment.baseUrlV1 + `wishlist`, { productId: productId });
  }

  remove(productId: string): Observable<any> {
    return this.httpClient.delete(environment.baseUrlV1 + `wishlist/${productId}`);
  }

  getWishList(): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `wishlist`);
  }
}
