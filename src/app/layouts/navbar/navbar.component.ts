import { FlowbiteService } from './../../core/services/flowbite.service';
import { Component, computed, inject, signal } from '@angular/core';
import { initFlowbite } from 'flowbite';
import { ThemeService } from '../../core/services/theme.service';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../features/auth/services/auth.service';
import { CartService } from '../../features/cart/pages/cart/services/cart.service';
import { WishlistService } from '../../features/wishlist/services/wishlist.service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.component.css',
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  protected readonly theme = inject(ThemeService);
  private readonly authService = inject(AuthService);
  private readonly flowbiteService = inject(FlowbiteService);
  private readonly router = inject(Router);
  private readonly cartService = inject(CartService);
  private readonly WishlistService = inject(WishlistService);

  isLogged = computed(() => this.authService.isLogged());

  protected readonly userName = computed(() => this.authService.user()?.name ?? '');
  protected readonly userEmail = computed(() => this.authService.user()?.email ?? '');
  cartCount = computed(() => this.cartService.cartCount());
  wishCount = computed(() => this.WishlistService.wishListCount());

  womenCategoryId = '6439d58a0049ad0b52b9003f';
  menCategoryId = '6439d5b90049ad0b52b90048';
  electronicsCategoryId = '6439d2d167d9aa4ca970649f';
  beutyCategoryId = '6439d30b67d9aa4ca97064b1';

  constructor(private FlowbiteService: FlowbiteService) {}

  ngOnInit(): void {
    this.FlowbiteService.loadFlowbite((flowbite) => {
      initFlowbite();
    });

    if (typeof localStorage !== 'undefined') {
      if (localStorage.getItem('EC-token')) {
        this.getWishListCount();
      }
      this.getCartCount();
    }
  }

  isUserMenuOpen = signal(false);

  toggleUserMenu(): void {
    this.isUserMenuOpen.update((v) => !v);
  }

  closeUserMenu(): void {
    this.isUserMenuOpen.set(false);
  }

  signOut(): void {
    localStorage.removeItem('EC-token');
    localStorage.removeItem('EC-User');
    this.router.navigate(['/login']);
    this.authService.isLogged.set(false);
    this.authService.user.set(null);
    this.cartService.cartCount.set(0);
    this.WishlistService.wishListCount.set(0);
  }

  getCartCount(): void {
    if (localStorage.getItem('EC-token')) {
      this.cartService.getLoggedUserCart().subscribe({
        next: (res) => {
          console.log(res);
          this.cartService.cartCount.set(res.numOfCartItems);
        },
      });
    } else {
      const saved = localStorage.getItem('cart');
      const list = saved ? JSON.parse(saved) : [];
      this.cartService.cartCount.set(list.length);
    }
  }

  getWishListCount(): void {
    this.WishlistService.getWishList().subscribe({
      next: (res) => {
        this.WishlistService.wishListCount.set(res.count);
      },
    });
  }

  onSearch(query: string): void {
    const trimmed = query.trim();
    this.router.navigate(['/shop'], {
      queryParams: trimmed ? { search: trimmed } : { search: null },
      queryParamsHandling: 'merge',
    });
  }
}
