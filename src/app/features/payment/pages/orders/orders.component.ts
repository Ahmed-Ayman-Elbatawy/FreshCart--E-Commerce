import { User } from './../../../auth/models/user.interface';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, inject, signal, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../cart/pages/cart/services/cart.service';
import { AuthService } from '../../../auth/services/auth.service';
import { Order } from '../../../cart/models/order.interface';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-orders',
  styleUrl: './orders.component.css',
  templateUrl: './orders.component.html',
})
export class OrdersComponent implements OnInit {
  private readonly cartService = inject(CartService);
  protected readonly pLATFORM_ID = inject(PLATFORM_ID);

  allOrders = signal<Order[] | null>(null);

  ngOnInit(): void {
    if (isPlatformBrowser(this.pLATFORM_ID)) {
      this.getAllOrder();
    }
  }

  getAllOrder(): void {
    this.cartService.getUserOrders(localStorage.getItem('EC-UserId')!).subscribe({
      next: (res) => {
        console.log(res);
        this.allOrders.set(res);
      },
    });
  }
}
