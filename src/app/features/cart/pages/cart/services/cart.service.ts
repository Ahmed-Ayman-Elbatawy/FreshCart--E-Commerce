import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../environments/environment';

@Service()
export class CartService {
  private readonly httpClient = inject(HttpClient);
  cartCount = signal<number>(0);

  clearUserCart(): Observable<any> {
    return this.httpClient.delete(environment.baseUrlV2 + 'cart');
  }

  removeSpecificCartItem(productId: string): Observable<any> {
    return this.httpClient.delete(environment.baseUrlV2 + `cart/${productId}`);
  }

  getLoggedUserCart(): Observable<any> {
    return this.httpClient.get(environment.baseUrlV2 + `cart`);
  }

  updateCartProduct(productId: string, count: number): Observable<any> {
    return this.httpClient.put(environment.baseUrlV2 + `cart/${productId}`, { count: count });
  }

  applyCouponToCart(couponName: string): Observable<any> {
    return this.httpClient.put(environment.baseUrlV2 + `cart/applyCoupon`, {
      couponName: couponName,
    });
  }

  addProductToCart(productId: string): Observable<any> {
    return this.httpClient.post(environment.baseUrlV2 + `cart`, {
      productId: productId,
    });
  }

  createCashOrder(cartId: string, data: object): Observable<any> {
    return this.httpClient.post(environment.baseUrlV2 + `orders/${cartId}`, data);
  }

  createCheckoutSession(cartId: string, data: object): Observable<any> {
    return this.httpClient.post(
      environment.baseUrlV1 + `orders/checkout-session/${cartId}?url=http://localhost:4200`,
      data,
    );
  }

  getUserOrders(userId: string): Observable<any> {
    return this.httpClient.get(environment.baseUrlV1 + `orders/user/${userId}`);
  }
}
