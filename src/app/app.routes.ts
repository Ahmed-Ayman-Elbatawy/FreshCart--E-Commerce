import { Routes } from '@angular/router';
import { loggedGuard } from './core/guards/logged-guard';

export const routes: Routes = [
  {
    path: '',
    title: 'FreshCart | Home',
    loadComponent: () =>
      import('./features/home/pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'home',
    title: 'FreshCart | Home',
    loadComponent: () =>
      import('./features/home/pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'shop',
    title: 'FreshCart | Shop',
    loadComponent: () =>
      import('./features/shop/pages/shop/shop.component').then((m) => m.ShopComponent),
  },
  {
    path: 'brands',
    title: 'FreshCart | Brands',
    loadComponent: () =>
      import('./features/brands/pages/brands/brands.component').then((m) => m.BrandsComponent),
  },
  {
    path: 'categories',
    title: 'FreshCart | Categories',
    loadComponent: () =>
      import('./features/categories/pages/categories/categories.component').then(
        (m) => m.CategoriesComponent,
      ),
  },
  {
    path: 'login',
    title: 'FreshCart | Sign In',
    loadComponent: () =>
      import('./features/auth/pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    title: 'FreshCart | Create Account',
    loadComponent: () =>
      import('./features/auth/pages/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'addresses',
    title: 'FreshCart | My Addresses',
    canActivate: [loggedGuard],
    loadComponent: () =>
      import('./features/auth/pages/addresses/addresses.component').then(
        (m) => m.AddressesComponent,
      ),
  },
  {
    path: 'settings',
    title: 'FreshCart | Account Settings',
    canActivate: [loggedGuard],
    loadComponent: () =>
      import('./features/auth/pages/my-account/my-account.component').then(
        (m) => m.MyAccountComponent,
      ),
  },
  {
    path: 'cart',
    title: 'FreshCart | Shopping Cart',
    canActivate: [loggedGuard],
    loadComponent: () =>
      import('./features/cart/pages/cart/cart.component').then((m) => m.CartComponent),
  },
  {
    path: 'wishlist',
    title: 'FreshCart | My Wishlist',
    canActivate: [loggedGuard],
    loadComponent: () =>
      import('./features/wishlist/pages/wishlist/wishlist.component').then(
        (m) => m.WishlistComponent,
      ),
  },
  {
    path: 'forget-password',
    title: 'FreshCart | Reset Password',
    loadComponent: () =>
      import('./features/auth/pages/forget-password/forget-password.component').then(
        (m) => m.ForgetPasswordComponent,
      ),
  },
  {
    path: 'allorders',
    title: 'FreshCart | My Orders',
    canActivate: [loggedGuard],
    loadComponent: () =>
      import('./features/payment/pages/orders/orders.component').then((m) => m.OrdersComponent),
  },
  {
    path: 'checkout',
    title: 'FreshCart | Checkout',
    canActivate: [loggedGuard],
    loadComponent: () =>
      import('./features/payment/pages/checkout/checkout.component').then(
        (m) => m.CheckoutComponent,
      ),
  },
  {
    path: 'shop/:id/:slug',
    title: 'FreshCart | Product Details',
    loadComponent: () =>
      import('./features/shop/pages/shop-details/shop-details.component').then(
        (m) => m.ShopDetailsComponent,
      ),
  },
  {
    path: 'categories/:id/:slug',
    title: 'FreshCart | Category Details',
    loadComponent: () =>
      import('./features/categories/pages/categories-details/categories-details.component').then(
        (m) => m.CategoriesDetailsComponent,
      ),
  },
  {
    path: 'brands/:id',
    title: 'FreshCart | Brand Products',
    loadComponent: () =>
      import('./features/brands/pages/brand-details/brand-details.component').then(
        (m) => m.BrandDetailsComponent,
      ),
  },
  {
    path: 'not-found',
    title: 'FreshCart | Page Not Found',
    loadComponent: () =>
      import('./features/notfound/notfound.component').then((m) => m.NotfoundComponent),
  },
  { path: '**', redirectTo: 'not-found' },
];
